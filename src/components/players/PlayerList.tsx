import { useMemo, useState } from 'react';
import { Edit2, Power, Trash2 } from 'lucide-react';
import { POSITION_LABELS, type Player, type Position } from '../../types';
import { PositionBadge, SkillBadge } from '../football';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { DataTable, type ColumnDef } from '../ui/DataTable';
import { Modal } from '../ui/Modal';

interface PlayerListProps {
  players: Player[];
  isUsedInMatches: (playerId: string) => boolean;
  onEdit: (player: Player) => void;
  onDelete: (playerId: string) => void;
  onToggleActive: (playerId: string) => void;
}

/**
 * Tabela listy zawodników z filtrowaniem po pozycji i statusie, sortowaniem oraz pełnym RWD.
 */
export function PlayerList({
  players,
  isUsedInMatches,
  onEdit,
  onDelete,
  onToggleActive,
}: PlayerListProps) {
  const [posFilter, setPosFilter] = useState<'ALL' | Position>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<Player | null>(null);
  const [blockedDeletePlayer, setBlockedDeletePlayer] = useState<Player | null>(null);

  const filteredBySelect = useMemo(() => {
    return players.filter((p) => {
      if (posFilter !== 'ALL' && p.position !== posFilter) return false;
      if (statusFilter === 'ACTIVE' && !p.active) return false;
      if (statusFilter === 'INACTIVE' && p.active) return false;
      return true;
    });
  }, [players, posFilter, statusFilter]);

  const handleRequestDelete = (player: Player) => {
    if (isUsedInMatches(player.id)) {
      setBlockedDeletePlayer(player);
    } else {
      setDeleteTarget(player);
    }
  };

  const columns: ColumnDef<Player>[] = [
    {
      key: 'name',
      label: 'Zawodnik',
      sortValue: (p) => `${p.lastName} ${p.firstName}`,
      render: (p) => (
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`md:hidden w-2 h-2 rounded-full shrink-0 ${
                p.active ? 'bg-emerald-400' : 'bg-slate-400'
              }`}
              title={p.active ? 'Aktywny' : 'Nieaktywny'}
            />
            <span className="font-semibold text-foreground truncate">
              {p.firstName} {p.lastName}
            </span>
          </div>
          <div className="text-xs text-muted-foreground truncate">„{p.nickname}”</div>
        </div>
      ),
    },
    {
      key: 'position',
      label: 'Pozycja',
      sortValue: (p) => POSITION_LABELS[p.position],
      render: (p) => <PositionBadge position={p.position} />,
    },
    {
      key: 'skill',
      label: 'Ocena',
      align: 'center',
      sortValue: (p) => p.skill,
      render: (p) => <SkillBadge skill={p.skill} showMax />,
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      hideOnMobile: true,
      sortValue: (p) => (p.active ? 1 : 0),
      render: (p) => (
        <Badge color={p.active ? 'green' : 'slate'}>{p.active ? 'Aktywny' : 'Nieaktywny'}</Badge>
      ),
    },
    {
      key: 'joinedAt',
      label: 'Dołączył',
      hideOnMobile: true,
      sortValue: (p) => p.joinedAt,
      render: (p) => <span className="text-xs text-muted-foreground tabular-nums">{p.joinedAt}</span>,
    },
    {
      key: 'actions',
      label: 'Akcje',
      align: 'right',
      render: (p) => (
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onToggleActive(p.id)}
            title={p.active ? 'Dezaktywuj zawodnika' : 'Aktywuj zawodnika'}
            className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg transition-colors ${
              p.active
                ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15'
                : 'text-muted-foreground hover:text-foreground hover:bg-blue-500/10'
            }`}
          >
            <Power className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(p)}
            title="Edytuj zawodnika"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-[#1D4ED8] dark:hover:text-[#38BDF8] hover:bg-blue-500/10 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleRequestDelete(p)}
            title="Usuń zawodnika"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        data={filteredBySelect}
        columns={columns}
        keyExtractor={(p) => p.id}
        defaultSortKey="skill"
        defaultSortDir="desc"
        searchPlaceholder="Szukaj po imieniu, nazwisku lub pseudonimie..."
        searchFilter={(p, q) =>
          `${p.firstName} ${p.lastName} ${p.nickname}`.toLowerCase().includes(q)
        }
        emptyMessage="Brak zawodników spełniających kryteria."
        extraFilters={
          <>
            <select
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value as 'ALL' | Position)}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 text-foreground focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            >
              <option value="ALL">Wszystkie pozycje</option>
              {(Object.keys(POSITION_LABELS) as Position[]).map((pos) => (
                <option key={pos} value={pos}>
                  {POSITION_LABELS[pos]}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 text-foreground focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            >
              <option value="ALL">Wszyscy (status)</option>
              <option value="ACTIVE">Tylko aktywni</option>
              <option value="INACTIVE">Tylko nieaktywni</option>
            </select>
          </>
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
        }}
        title="Usuń zawodnika"
        message={
          deleteTarget
            ? `Czy na pewno chcesz usunąć zawodnika ${deleteTarget.firstName} ${deleteTarget.lastName} („${deleteTarget.nickname}”)?`
            : ''
        }
        confirmLabel="Usuń"
      />

      {/* Blokada usunięcia zawodnika obecnego w historii meczów */}
      <Modal
        open={Boolean(blockedDeletePlayer)}
        onClose={() => setBlockedDeletePlayer(null)}
        title="Nie można usunąć zawodnika"
        size="md"
      >
        {blockedDeletePlayer && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Zawodnik{' '}
              <strong className="text-foreground">
                {blockedDeletePlayer.firstName} {blockedDeletePlayer.lastName}
              </strong>{' '}
              występuje w zapisanej historii meczów. Aby zachować spójność statystyk, usunięcie jest
              zablokowane — możesz jednak oznaczyć go jako nieaktywnego, aby nie pojawiał się domyślnie w
              losowaniu.
            </p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              <Button
                variant="outline"
                onClick={() => setBlockedDeletePlayer(null)}
                className="w-full sm:w-auto"
              >
                Zamknij
              </Button>
              {blockedDeletePlayer.active && (
                <Button
                  variant="primary"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    onToggleActive(blockedDeletePlayer.id);
                    setBlockedDeletePlayer(null);
                  }}
                >
                  Dezaktywuj zawodnika
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
