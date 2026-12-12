import { useState, type FormEvent } from 'react';
import { CalendarDays, Edit2, MapPin, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Modal } from '../components/ui/Modal';
import { useData } from '../store/DataContext';
import { SURFACE_LABELS, type SurfaceType, type Venue } from '../types';

const SURFACES: SurfaceType[] = ['orlik', 'sztuczna', 'trawa', 'hala'];

const INPUT_CLASS =
  'w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#050A1F]/70 text-foreground placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]';

const LABEL_CLASS =
  'block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5';

/**
 * Strona zarządzania boiskami i miejscami rozgrywania meczów.
 */
export function Venues() {
  const { data, addVenue, updateVenue, deleteVenue } = useData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Venue | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Venue | null>(null);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [surface, setSurface] = useState<SurfaceType>('orlik');
  const [notes, setNotes] = useState('');

  const openAdd = () => {
    setEditing(null);
    setName('');
    setAddress('');
    setSurface('orlik');
    setNotes('');
    setFormOpen(true);
  };

  const openEdit = (venue: Venue) => {
    setEditing(venue);
    setName(venue.name);
    setAddress(venue.address);
    setSurface(venue.surface);
    setNotes(venue.notes ?? '');
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      address: address.trim() || 'Brak adresu',
      surface,
      notes: notes.trim() || undefined,
    };
    if (editing) {
      updateVenue({ ...payload, id: editing.id });
    } else {
      addVenue(payload);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-foreground">
            Boiska i miejsca gry
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Dodawaj boiska, orliki i hale, na których rozgrywacie mecze.
          </p>
        </div>
        <Button variant="primary" onClick={openAdd} className="w-full sm:w-auto min-h-[44px]">
          <Plus className="w-4 h-4" />
          Dodaj boisko
        </Button>
      </div>

      {data.venues.length === 0 ? (
        <Card>
          <p className="text-center text-sm text-muted-foreground py-6">
            Brak zapisanych boisk. Dodaj pierwsze miejsce rozgrywek.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.venues.map((venue) => {
            const matchCount = data.matches.filter((m) => m.venueId === venue.id).length;
            return (
              <Card key={venue.id} className="flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-lg bg-blue-600/10 text-[#1D4ED8] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] border border-blue-500/25 dark:border-[#38BDF8]/30 shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-heading font-bold text-foreground truncate">
                          {venue.name}
                        </h3>
                        <p className="text-xs text-muted-foreground truncate">{venue.address}</p>
                      </div>
                    </div>
                    <Badge color="blue" className="shrink-0">
                      {SURFACE_LABELS[venue.surface]}
                    </Badge>
                  </div>

                  {venue.notes && (
                    <p className="text-xs text-muted-foreground bg-slate-50/80 dark:bg-[#050A1F]/60 border border-[#CBD5E1]/70 dark:border-[#1E2E68] rounded-lg p-2.5">
                      {venue.notes}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#CBD5E1]/70 dark:border-[#1E2E68] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                    <CalendarDays className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                    Mecze: <strong className="text-foreground">{matchCount}</strong>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(venue)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-[#1D4ED8] dark:hover:text-[#38BDF8] hover:bg-blue-500/10 transition-colors"
                      title="Edytuj boisko"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(venue)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Usuń boisko"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edytuj boisko' : 'Dodaj nowe boisko'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Nazwa boiska *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="np. Orlik przy Szkole nr 12"
              className={INPUT_CLASS}
              required
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Adres / lokalizacja</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="np. ul. Sportowa 14"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Rodzaj nawierzchni</label>
            <select
              value={surface}
              onChange={(e) => setSurface(e.target.value as SurfaceType)}
              className={INPUT_CLASS}
            >
              {SURFACES.map((s) => (
                <option key={s} value={s}>
                  {SURFACE_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Dodatkowe informacje</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="np. parking, godziny otwarcia, wymagane obuwie..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#050A1F]/70 text-foreground placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            />
          </div>

          <div className="pt-3 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-[#CBD5E1]/70 dark:border-[#1E2E68]">
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              className="w-full sm:w-auto min-h-[44px]"
            >
              Anuluj
            </Button>
            <Button type="submit" variant="primary" className="w-full sm:w-auto min-h-[44px]">
              {editing ? 'Zapisz zmiany' : 'Dodaj boisko'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteVenue(deleteTarget.id);
        }}
        title="Usuń boisko"
        message={
          deleteTarget
            ? `Czy na pewno chcesz usunąć boisko „${deleteTarget.name}”? Zapisane mecze pozostaną w historii.`
            : ''
        }
        confirmLabel="Usuń"
      />
    </div>
  );
}
