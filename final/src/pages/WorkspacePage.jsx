import { useRef, useState, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import Viewport from '../features/workspace/Viewport';
import ObjectTree from '../features/workspace/ObjectTree';
import PropertiesPanel from '../features/workspace/PropertiesPanel';
import CameraControls from '../features/workspace/CameraControls';
import Toolbar from '../features/workspace/Toolbar';
import Dock from '../features/workspace/Dock';
import Drawer from '../features/workspace/Drawer';
import DevicesPanel from '../features/workspace/DevicesPanel';
import ModelActions from '../features/workspace/ModelActions';
import { CubeIcon, ScanIcon, SparkIcon, PulseIcon, UsersIcon, HeadsetIcon } from '../components/Icons';
import ToolsBar from '../features/workspace/ToolsBar';
import AIAssistant from '../features/workspace/AIAssistant';
import SimulationPanel from '../features/workspace/SimulationPanel';
import CollaborationPanel from '../features/workspace/CollaborationPanel';
import { GestureBridge } from '../gesture/GestureBridge';
import '../styles/workspace.css';

const TABS = [
  { id: 'model', label: 'Model', icon: CubeIcon, title: 'Model: import, parts, properties', sub: 'Import, browse parts, inspect properties' },
  { id: 'inspect', label: 'Inspect', icon: ScanIcon, title: 'Inspect: explode, section, measure', sub: 'Explode, section and measure' },
  { id: 'ai', label: 'AI', icon: SparkIcon, title: 'AI design assistant', sub: 'Natural language, voice and agents' },
  { id: 'sim', label: 'Simulate', icon: PulseIcon, title: 'Live simulation', sub: 'Mass, stress and safety feedback' },
  { id: 'collab', label: 'Collab', icon: UsersIcon, title: 'Live collaboration', sub: 'Shared 3D room' },
  { id: 'devices', label: 'Devices', icon: HeadsetIcon, title: 'Gestures, VR and AR', sub: 'Gestures, Quest 3S and phone AR' },
];

// Same-origin by default (Vite proxies /gesture to the relay), so it also works over https.
const GESTURE_BRIDGE_URL = import.meta.env.VITE_GESTURE_BRIDGE_URL
  || `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/gesture`;

// App owns only the plain-data state that React needs to render UI:
// the object tree snapshot, the selected part's properties, tool state
// (explode/section/measure), and gesture connection status. The live
// Three.js world — and now the live gesture bridge — lives entirely
// inside SceneManager / GestureBridge, reached through viewportRef.
export default function WorkspacePage({ onHome }) {
  const viewportRef = useRef(null);
  const gestureBridgeRef = useRef(null);

  const [tree, setTree] = useState(null);
  const [properties, setProperties] = useState(null);
  const [modelName, setModelName] = useState(null);
  const [error, setError] = useState(null);

  const [explodeFactor, setExplodeFactorState] = useState(0);
  const [explodeAvailable, setExplodeAvailable] = useState(false);
  const [section, setSection] = useState({ enabled: false, axis: 'x', offset: 0, bounds: { min: -1, max: 1 } });
  const [measureActive, setMeasureActive] = useState(false);
  const [measure, setMeasure] = useState(null); // { pointCount, distance, screenA, screenB } | null
  const [simulation, setSimulation] = useState({ hasModel: false, massKg: null, stressIndex: null, maxStress: null, safety: 'none', safetyLabel: 'No model' });
  const [heatmap, setHeatmap] = useState(false);

  const [gestureEnabled, setGestureEnabled] = useState(false);
  const [gestureStatus, setGestureStatus] = useState('idle');
  const [activeGesture, setActiveGesture] = useState('NONE');
  const [sceneManager, setSceneManager] = useState(null);
  const [trackerNote, setTrackerNote] = useState(null);

  const [arActive, setArActive] = useState(false);
  const [arPlaced, setArPlaced] = useState(false);

  const hasModel = !!tree;

  // Which feature section is open (null = all closed, viewport full-bleed).
  const [tab, setTab] = useState('model');
  const [collabStatus, setCollabStatus] = useState('offline');
  const toggleTab = (id) => setTab((t) => (t === id ? null : id));
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setTab(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Wait for Viewport to explicitly hand us the live SceneManager. This
  // avoids a startup race where React renders before the Three.js manager
  // exists (and is especially important under React StrictMode).
  const handleManagerReady = useCallback((manager) => {
    if (!manager) return;
    manager.onSimulationChange = setSimulation;
    manager.onArPlacedChange = setArPlaced;
    manager.onArSessionChange = setArActive;
    // Fires for EVERY model load, including one that arrives from another
    // device through a collaboration room. Without this the object tree, the
    // tools and the AR button never learned that a remote model had loaded.
    manager.onModelLoaded = (_source, name) => {
      setTree(manager.getObjectTree());
      setModelName(name || 'shared-model');
      setExplodeFactorState(0);
      setExplodeAvailable(manager.getExplodeAvailable());
      setSection({ enabled: false, axis: 'x', offset: 0, bounds: manager.getSectionBounds() });
      manager.setSectionEnabled(false);
      setMeasureActive(false);
      manager.setMeasureActive(false);
      setError(null);
    };
    if (import.meta.env.DEV) window.__kinesis = manager; // handy for console debugging
    setSceneManager(manager);
    const bridge = new GestureBridge(manager, {
      url: GESTURE_BRIDGE_URL,
      onStatusChange: setGestureStatus,
      onGestureChange: setActiveGesture,
    });
    gestureBridgeRef.current?.disconnect();
    gestureBridgeRef.current = bridge;
  }, []);

  useEffect(() => () => {
    gestureBridgeRef.current?.disconnect();
  }, []);

  const handleToggleGesture = () => {
    const bridge = gestureBridgeRef.current;
    if (!bridge) return;
    if (gestureEnabled) {
      bridge.disconnect();
      setGestureEnabled(false);
      setGestureStatus('idle');
    } else {
      setGestureEnabled(true);
      bridge.connect();
      // Make sure the Python hand tracker is running (it normally starts with
      // `npm run dev`, but its camera window may have been closed).
      setTrackerNote(null);
      fetch('/__kinesis/tracker/start', { method: 'POST' })
        .then((r) => r.json())
        .then((r) => { if (r && r.ok === false && r.reason) setTrackerNote(`Hand tracker not started: ${r.reason}`); })
        .catch(() => { /* production build or no dev server: nothing to start */ });
    }
  };

  const handleLoad = async (source) => {
    setError(null);
    try {
      await viewportRef.current.loadModel(source);
      setModelName(source instanceof File ? source.name : source.split('/').pop());

      const manager = viewportRef.current.getManager();
      setExplodeFactorState(0);
      setExplodeAvailable(manager.getExplodeAvailable());
      const bounds = manager.getSectionBounds();
      setSection({ enabled: false, axis: 'x', offset: 0, bounds });
      manager.setSectionEnabled(false);
      setMeasureActive(false);
      manager.setMeasureActive(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelect = (uuid) => {
    viewportRef.current.selectByUuid(uuid);
  };

  const handleExplodeChange = (factor) => {
    setExplodeFactorState(factor);
    viewportRef.current.getManager().setExplodeFactor(factor);
  };

  const handleSectionToggle = (enabled) => {
    setSection((s) => ({ ...s, enabled }));
    viewportRef.current.getManager().setSectionEnabled(enabled);
  };
  const handleSectionAxis = (axis) => {
    const manager = viewportRef.current.getManager();
    manager.setSectionAxis(axis);
    setSection((s) => ({ ...s, axis, offset: 0, bounds: manager.getSectionBounds() }));
  };
  const handleSectionOffset = (offset) => {
    setSection((s) => ({ ...s, offset }));
    viewportRef.current.getManager().setSectionOffset(offset);
  };

  const handleMeasureToggle = (active) => {
    setMeasureActive(active);
    viewportRef.current.getManager().setMeasureActive(active);
    if (!active) setMeasure(null);
  };

  const handleMeasureChange = useCallback((result) => setMeasure(result), []);

  const handleEnterVR = async () => {
    try { await viewportRef.current?.enterVR(); }
    catch (err) { setError(err.message || 'Could not start VR.'); }
  };

  const handleToggleAR = async () => {
    try {
      if (arActive) {
        await viewportRef.current?.exitAR();
        setArActive(false);
        setArPlaced(false);
      } else {
        setError(null);
        await viewportRef.current?.enterAR();
        setArActive(true);
      }
    } catch (err) {
      setError(err.message || 'Could not start AR.');
    }
  };

  const handleAICommand = (toolCall) => {
    const manager = viewportRef.current?.getManager();
    if (!manager) return;
    const needsSelection = ['scale', 'move', 'rotate', 'reset'].includes(toolCall?.arguments?.action);
    if (needsSelection && !manager.selected) return;
    const args = toolCall?.arguments || {};
    if (toolCall.name !== 'transform_selected_part') return;
    if (args.action === 'scale' && Number.isFinite(args.factor)) manager.scaleSelectedByFactor(args.factor);
    if (args.action === 'move') manager.translateSelectedBy(Number(args.dx || 0), Number(args.dy || 0), Number(args.dz || 0));
    if (args.action === 'explode') {
      const factor = THREE.MathUtils.clamp(Number(args.explodeFactor ?? 0.7), 0, 1);
      manager.setExplodeFactor(factor);
      setExplodeFactorState(factor);
    }
    if (args.action === 'section') {
      const axis = args.sectionAxis || 'x';
      manager.setSectionAxis(axis);
      manager.setSectionEnabled(args.sectionEnabled !== false);
      setSection((s) => ({ ...s, axis, enabled: args.sectionEnabled !== false, offset: 0, bounds: manager.getSectionBounds() }));
    }
    if (args.action === 'measure') {
      manager.setMeasureActive(args.measureEnabled !== false);
      setMeasureActive(args.measureEnabled !== false);
    }
    if (args.action === 'reset') manager.resetSelectedTransform();
    if (args.action === 'rotate') {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(
        THREE.MathUtils.degToRad(Number(args.rx || 0)),
        THREE.MathUtils.degToRad(Number(args.ry || 0)),
        THREE.MathUtils.degToRad(Number(args.rz || 0))
      ));
      manager.rotateSelectedByDelta(q);
    }
    manager.refreshSelectedProperties();
  };

  const handleHeatmapToggle = (enabled) => {
    setHeatmap(enabled);
    viewportRef.current?.getManager()?.setHeatmapEnabled(enabled);
  };

  const handleSimulationRefresh = () => viewportRef.current?.getManager()?.calculateSimulation();

  const tabInfo = (id) => TABS.find((t) => t.id === id);
  const closeTab = () => setTab(null);
  const handleLoadSample = (url) => handleLoad(url || '/models/sample_assembly.obj');

  return (
    <div className="app">
      <Toolbar
        onHome={onHome}
        modelName={modelName}
        gestureStatus={gestureStatus}
        activeGesture={activeGesture}
        gestureEnabled={gestureEnabled}
        onToggleGesture={handleToggleGesture}
      />
      <div className="app__body">
        <div className="app__viewport-wrap">
          <Viewport
            ref={viewportRef}
            onTreeChange={setTree}
            onSelectionChange={setProperties}
            onMeasureChange={handleMeasureChange}
            onManagerReady={handleManagerReady}
          />
          {error && <div className="viewport-error">{error}</div>}

          {!hasModel && (
            <div className="empty-state glass">
              <h2>No model yet</h2>
              <p>Load the sample assembly or import your own OBJ / STL to begin.</p>
              <ModelActions onLoadFile={handleLoad} onLoadSample={handleLoadSample} />
            </div>
          )}

          {hasModel && sceneManager && !arActive && <CameraControls manager={sceneManager} />}

          {measure?.pointCount === 2 && measure.screenA && measure.screenB && (
            <div
              className="measure-label"
              style={{
                left: (measure.screenA.x + measure.screenB.x) / 2,
                top: (measure.screenA.y + measure.screenB.y) / 2,
              }}
            >
              {measure.distance.toFixed(3)} units
            </div>
          )}

          {measureActive && !hasModel && (
            <div className="viewport-error">Load a model before measuring.</div>
          )}

          <Dock
            tabs={TABS}
            active={tab}
            onSelect={toggleTab}
            badges={{ devices: gestureEnabled && gestureStatus === 'connected', collab: collabStatus === 'connected', sim: !!simulation?.hasModel && heatmap }}
          />

          <Drawer id="model" active={tab} title="Model" sub={tabInfo('model').sub} onClose={closeTab}>
            <ModelActions onLoadFile={handleLoad} onLoadSample={handleLoadSample} />
            <div className="drawer__chip">{modelName || 'No model loaded'}</div>
            <ObjectTree tree={tree} selectedUuid={properties?.uuid} onSelect={handleSelect} />
            <PropertiesPanel properties={properties} />
          </Drawer>

          <Drawer id="inspect" active={tab} title="Inspect" sub={tabInfo('inspect').sub} onClose={closeTab}>
            {!hasModel && <p className="drawer__hint">Load a model in the Model section to use these tools.</p>}
            <ToolsBar
              disabled={!hasModel}
              explode={{ factor: explodeFactor, available: explodeAvailable, onChange: handleExplodeChange }}
              section={{
                enabled: section.enabled,
                axis: section.axis,
                offset: section.offset,
                bounds: section.bounds,
                onToggle: handleSectionToggle,
                onAxisChange: handleSectionAxis,
                onOffsetChange: handleSectionOffset,
              }}
              measure={{ active: measureActive, distance: measure?.distance, onToggle: handleMeasureToggle }}
            />
          </Drawer>

          <Drawer id="ai" active={tab} title="AI assistant" sub={tabInfo('ai').sub} onClose={closeTab}>
            <AIAssistant selected={properties} onApplyCommand={handleAICommand} />
          </Drawer>

          <Drawer
            id="sim"
            active={tab}
            title="Live simulation"
            sub={tabInfo('sim').sub}
            badge={<span className={`sim-status ${simulation?.hasModel ? 'sim-status--live' : ''}`}>LIVE</span>}
            onClose={closeTab}
          >
            <SimulationPanel simulation={simulation} heatmap={heatmap} onToggleHeatmap={handleHeatmapToggle} onRefresh={handleSimulationRefresh} />
          </Drawer>

          <Drawer
            id="collab"
            active={tab}
            title="Collaboration"
            sub={tabInfo('collab').sub}
            badge={<span className={`collab-status collab-status--${collabStatus}`}>{collabStatus}</span>}
            onClose={closeTab}
          >
            <CollaborationPanel manager={sceneManager} onStatus={setCollabStatus} />
          </Drawer>

          <Drawer id="devices" active={tab} title="Devices" sub={tabInfo('devices').sub} onClose={closeTab}>
            <DevicesPanel
              gestureEnabled={gestureEnabled}
              gestureStatus={gestureStatus}
              activeGesture={activeGesture}
              onToggleGesture={handleToggleGesture}
              onEnterVR={handleEnterVR}
              onToggleAR={handleToggleAR}
              arActive={arActive}
              arError={error}
              hasModel={hasModel}
              trackerNote={trackerNote}
            />
          </Drawer>
        </div>
      </div>
    </div>
  );
}
