import { useMemo, useState } from 'react';
import { ChevronIcon, CloseIcon, SearchIcon } from '../../components/Icons';

function countParts(node) {
  if (!node) return 0;
  return (node.isMesh ? 1 : 0) + node.children.reduce((sum, child) => sum + countParts(child), 0);
}

// Keeps a node when its own name matches or when any descendant does, so a
// match is always shown together with the groups that lead to it.
function filterTree(node, query) {
  const children = node.children.map((child) => filterTree(child, query)).filter(Boolean);
  if (children.length || node.name.toLowerCase().includes(query)) return { ...node, children };
  return null;
}

function collectGroupIds(node, ids = new Set()) {
  if (node.children.length) {
    ids.add(node.uuid);
    node.children.forEach((child) => collectGroupIds(child, ids));
  }
  return ids;
}

function TreeNode({ node, depth, selectedUuid, onSelect, collapsed, onToggle, searching }) {
  const isSelectable = node.isMesh;
  const isSelected = node.uuid === selectedUuid;
  const hasChildren = node.children.length > 0;
  // While searching, every group stays open so no match is hidden.
  const isExpanded = searching || !collapsed.has(node.uuid);

  return (
    <div>
      <div
        className={`tree-row${isSelected ? ' tree-row--selected' : ''}${isSelectable ? ' tree-row--mesh' : ''}`}
        style={{ paddingLeft: 12 + depth * 16 }}
      >
        {hasChildren ? (
          <button
            type="button"
            className={`tree-row__toggle${isExpanded ? ' is-expanded' : ''}`}
            disabled={searching}
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${node.name}`}
            onClick={() => onToggle(node.uuid)}
          >
            <ChevronIcon />
          </button>
        ) : (
          <span className="tree-row__icon">▢</span>
        )}
        <button
          type="button"
          className="tree-row__label"
          disabled={!isSelectable}
          title={node.name}
          onClick={() => onSelect(node.uuid)}
        >
          {node.name}
        </button>
      </div>
      {isExpanded && node.children.map((child) => (
        <TreeNode
          key={child.uuid}
          node={child}
          depth={depth + 1}
          selectedUuid={selectedUuid}
          onSelect={onSelect}
          collapsed={collapsed}
          onToggle={onToggle}
          searching={searching}
        />
      ))}
    </div>
  );
}

// Pure render of whatever SceneManager.getObjectTree() produced.
// No Three.js imports here on purpose — this panel doesn't know or
// care that the data came from a 3D scene; it just renders a tree.
export default function ObjectTree({ tree, selectedUuid, onSelect }) {
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState(() => new Set());

  const normalized = query.trim().toLowerCase();
  const searching = normalized !== '';
  const visibleTree = useMemo(
    () => (tree && normalized ? filterTree(tree, normalized) : tree),
    [tree, normalized]
  );
  const partCount = useMemo(() => countParts(tree), [tree]);

  const toggle = (uuid) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (!next.delete(uuid)) next.add(uuid);
      return next;
    });
  };

  // Escape clears the search first; the workspace also listens for Escape to
  // close the drawer, so only let the key through when there is nothing to clear.
  const handleSearchKey = (event) => {
    if (event.key === 'Escape' && query) {
      event.stopPropagation();
      setQuery('');
    }
  };

  return (
    <div className="panel">
      <div className="panel__header tree-header">
        <span>Object Tree</span>
        {tree && <span>{partCount} {partCount === 1 ? 'part' : 'parts'}</span>}
      </div>
      {tree && (
        <div className="tree-tools">
          <div className="tree-search">
            <SearchIcon />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleSearchKey}
              placeholder="Find a part"
              aria-label="Find a part"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><CloseIcon width={12} height={12} /></button>
            )}
          </div>
          <button type="button" className="tree-tools__btn" disabled={searching} onClick={() => setCollapsed(new Set())}>Expand all</button>
          <button type="button" className="tree-tools__btn" disabled={searching} onClick={() => setCollapsed(collectGroupIds(tree))}>Collapse all</button>
        </div>
      )}
      <div className="panel__body">
        {!tree && <div className="panel__empty">No model loaded. Import an .obj or .stl file to begin.</div>}
        {tree && !visibleTree && <div className="panel__empty">No parts match “{query.trim()}”.</div>}
        {visibleTree && (
          <TreeNode
            node={visibleTree}
            depth={0}
            selectedUuid={selectedUuid}
            onSelect={onSelect}
            collapsed={collapsed}
            onToggle={toggle}
            searching={searching}
          />
        )}
      </div>
    </div>
  );
}
