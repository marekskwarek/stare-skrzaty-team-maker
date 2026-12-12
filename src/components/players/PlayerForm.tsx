import { useEffect, useState, type FormEvent } from 'react';
import { POSITION_LABELS, type Player, type Position } from '../../types';
import { SkillBadge } from '../football';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface PlayerFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Player, 'id'>) => void;
  initialPlayer?: Player | null;
}

const POSITIONS: Position[] = ['GK', 'DEF', 'MID', 'FWD', 'UNI'];

const INPUT_CLASS =
  'w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#050A1F]/70 text-foreground placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]';

const LABEL_CLASS =
  'block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5';

/**
 * Responsywny formularz dodawania oraz edycji zawodnika w oknie modalnym.
 */
export function PlayerForm({ open, onClose, onSubmit, initialPlayer }: PlayerFormProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nickname, setNickname] = useState('');
  const [position, setPosition] = useState<Position>('MID');
  const [skill, setSkill] = useState(6);
  const [active, setActive] = useState(true);
  const [joinedAt, setJoinedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialPlayer) {
      setFirstName(initialPlayer.firstName);
      setLastName(initialPlayer.lastName);
      setNickname(initialPlayer.nickname);
      setPosition(initialPlayer.position);
      setSkill(initialPlayer.skill);
      setActive(initialPlayer.active);
      setJoinedAt(initialPlayer.joinedAt);
    } else {
      setFirstName('');
      setLastName('');
      setNickname('');
      setPosition('MID');
      setSkill(6);
      setActive(true);
      setJoinedAt(new Date().toISOString().slice(0, 10));
    }
    setError('');
  }, [initialPlayer, open]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setError('Podaj imię i nazwisko zawodnika.');
      return;
    }

    onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      nickname: nickname.trim() || firstName.trim(),
      position,
      skill: Math.min(10, Math.max(1, Number(skill) || 5)),
      active,
      joinedAt: joinedAt || new Date().toISOString().slice(0, 10),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialPlayer ? 'Edytuj zawodnika' : 'Dodaj nowego zawodnika'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/35 text-xs text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Imię *</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="np. Jan"
              className={INPUT_CLASS}
              required
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Nazwisko *</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="np. Kowalski"
              className={INPUT_CLASS}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Pseudonim</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="np. Skrzat"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Pozycja</label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value as Position)}
              className={INPUT_CLASS}
            >
              {POSITIONS.map((pos) => (
                <option key={pos} value={pos}>
                  {POSITION_LABELS[pos]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-lg border border-[#CBD5E1]/80 dark:border-[#1E2E68] bg-slate-50/70 dark:bg-[#050A1F]/45 p-3.5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Ocena umiejętności (1–10)
            </label>
            <SkillBadge skill={skill} showMax />
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={skill}
            onChange={(e) => setSkill(Number(e.target.value))}
            className="w-full h-2 accent-[#2563EB] dark:accent-[#38BDF8] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-muted-foreground mt-1.5 tabular-nums">
            <span>1 (Początkujący)</span>
            <span>5 (Solidny)</span>
            <span>10 (Gwiazda)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:items-end">
          <div>
            <label className={LABEL_CLASS}>Data dołączenia</label>
            <input
              type="date"
              value={joinedAt}
              onChange={(e) => setJoinedAt(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>

          <label className="flex items-center gap-3 min-h-[44px] sm:min-h-[40px] px-3 rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-slate-50/70 dark:bg-[#050A1F]/50 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4 rounded accent-[#2563EB] dark:accent-[#38BDF8]"
            />
            <span className="text-sm font-medium text-foreground">Zawodnik aktywny</span>
          </label>
        </div>

        <div className="pt-3 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-[#CBD5E1]/70 dark:border-[#1E2E68]">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Anuluj
          </Button>
          <Button type="submit" variant="primary" className="w-full sm:w-auto">
            {initialPlayer ? 'Zapisz zmiany' : 'Dodaj zawodnika'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
