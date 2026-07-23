import type { Cell as CellType } from './types';

export function CellView({ cell }: { cell: CellType }) {
  if (cell.kind === 'plain') {
    return (
      <div
        style={{
          minWidth: 0,
          color: '#1F2E35',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {cell.text}
      </div>
    );
  }

  if (cell.kind === 'badge') {
    return (
      <div style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
        <span
          style={{
            fontFamily: "'Poppins',sans-serif",
            fontSize: 11.5,
            fontWeight: 600,
            padding: '4px 10px',
            borderRadius: 999,
            color: cell.color,
            background: cell.bg,
            whiteSpace: 'nowrap',
          }}
        >
          {cell.text}
        </span>
      </div>
    );
  }

  if (cell.kind === 'rowActions') {
    return (
      <div style={{ display: 'flex', gap: 3, flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
        <button onClick={cell.onEdit} title="Modifier" style={actionBtnStyle('#164A23')}>
          Modifier
        </button>
        <button onClick={cell.onDelete} title="Supprimer" style={actionBtnStyle('#A6341D')}>
          Supprimer
        </button>
      </div>
    );
  }

  if (cell.kind === 'entityActions') {
    return (
      <div style={{ display: 'flex', gap: 3, flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
        <button onClick={cell.onEdit} title="Modifier" style={actionBtnStyle('#164A23')}>
          Modifier
        </button>
        <button onClick={cell.onDetail} title="Détails" style={actionBtnStyle('#6B6459')}>
          Détails
        </button>
        <button onClick={cell.onDelete} title="Supprimer" style={actionBtnStyle('#A6341D')}>
          Supprimer
        </button>
      </div>
    );
  }

  if (cell.kind === 'editDetailActions') {
    return (
      <div style={{ display: 'flex', gap: 3, flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
        <button onClick={cell.onEdit} title="Modifier" style={actionBtnStyle('#164A23')}>
          Modifier
        </button>
        <button onClick={cell.onDetail} title="Détails" style={actionBtnStyle('#6B6459')}>
          Détails
        </button>
      </div>
    );
  }

  return null;
}

function actionBtnStyle(color: string): React.CSSProperties {
  return {
    padding: '4px 6px',
    border: `1px solid ${color}`,
    background: 'transparent',
    color,
    borderRadius: 5,
    fontSize: 10,
    fontWeight: 600,
    cursor: 'pointer',
  };
}
