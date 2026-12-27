import {
  ArrowIcon, FitIcon, MinusIcon, PlusIcon, ResetIcon, RotateLeftIcon, RotateRightIcon,
} from '../../components/Icons';

const VIEWS = [
  { id: 'iso', label: 'Iso' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
];

const ROTATE_STEP = Math.PI / 12; // 15 degrees

const ACTIONS = [
  { label: 'Rotate left', icon: <RotateLeftIcon />, run: (m) => m.rotateCamera(-ROTATE_STEP) },
  { label: 'Rotate right', icon: <RotateRightIcon />, run: (m) => m.rotateCamera(ROTATE_STEP) },
  { label: 'Zoom in', icon: <PlusIcon />, run: (m) => m.zoomCamera(0.85) },
  { label: 'Zoom out', icon: <MinusIcon />, run: (m) => m.zoomCamera(1 / 0.85) },
  { label: 'Fit model to view', icon: <FitIcon />, run: (m) => m.fitView() },
  { label: 'Pan left', icon: <ArrowIcon style={{ transform: 'rotate(180deg)' }} />, run: (m) => m.panCamera(-1, 0) },
  { label: 'Pan right', icon: <ArrowIcon />, run: (m) => m.panCamera(1, 0) },
  { label: 'Pan up', icon: <ArrowIcon style={{ transform: 'rotate(-90deg)' }} />, run: (m) => m.panCamera(0, 1) },
  { label: 'Pan down', icon: <ArrowIcon style={{ transform: 'rotate(90deg)' }} />, run: (m) => m.panCamera(0, -1) },
  { label: 'Reset camera', icon: <ResetIcon />, run: (m) => m.resetCamera() },
];

// On-screen camera buttons, for users without a mouse wheel or middle button.
// All the maths lives in SceneManager; this only forwards clicks to it.
export default function CameraControls({ manager }) {
  return (
    <div className="camera-controls glass" role="group" aria-label="Camera controls">
      <div className="camera-controls__views">
        {VIEWS.map(({ id, label }) => (
          <button key={id} type="button" title={`${label} view`} onClick={() => manager.setCameraView(id)}>{label}</button>
        ))}
      </div>
      <div className="camera-controls__actions">
        {ACTIONS.map(({ label, icon, run }) => (
          <button key={label} type="button" title={label} aria-label={label} onClick={() => run(manager)}>{icon}</button>
        ))}
      </div>
    </div>
  );
}
