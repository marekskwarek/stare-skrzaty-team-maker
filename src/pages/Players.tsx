import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { PlayerForm } from '../components/players/PlayerForm';
import { PlayerList } from '../components/players/PlayerList';
import { Button } from '../components/ui/Button';
import { useData } from '../store/DataContext';
import type { Player } from '../types';

/**
 * Strona zarządzania kadrą zawodników (dodawanie, edycja, usuwanie, wyszukiwanie i filtrowanie).
 */
export function Players() {
  const { data, addPlayer, updatePlayer, deletePlayer, togglePlayerActive, isPlayerUsedInMatches } =
    useData();
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  const activeCount = data.players.filter((p) => p.active).length;

  const handleOpenAdd = () => {
    setEditingPlayer(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (player: Player) => {
    setEditingPlayer(player);
    setFormOpen(true);
  };

  const handleSubmit = (payload: Omit<Player, 'id'>) => {
    if (editingPlayer) {
      updatePlayer({ ...payload, id: editingPlayer.id });
    } else {
      addPlayer(payload);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-foreground">
            Zawodnicy
          </h1>
          <p className="text-sm text-muted-foreground mt-1 tabular-nums">
            Łącznie {data.players.length} zawodników ({activeCount} aktywnych)
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenAdd} className="w-full sm:w-auto min-h-[44px]">
          <UserPlus className="w-4 h-4" />
          Dodaj zawodnika
        </Button>
      </div>

      <PlayerList
        players={data.players}
        isUsedInMatches={isPlayerUsedInMatches}
        onEdit={handleOpenEdit}
        onDelete={deletePlayer}
        onToggleActive={togglePlayerActive}
      />

      <PlayerForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        initialPlayer={editingPlayer}
      />
    </div>
  );
}
