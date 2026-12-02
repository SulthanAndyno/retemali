'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { useVolunteerDivisions } from '@/features/volunteers';
import type { VolunteerDivision } from '@/features/volunteers';

export function VolunteerDivisionManager() {
  const { divisions, activeDivisions, save, reset } = useVolunteerDivisions();
  const [newLabel, setNewLabel] = useState('');
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const patchDivision = (index: number, patch: Partial<VolunteerDivision>) => {
    save(
      divisions.map((division, position) =>
        position === index ? { ...division, ...patch } : division
      )
    );
  };

  const move = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= divisions.length) return;

    const next = [...divisions];
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    save(next);
  };

  const remove = (index: number) => {
    save(divisions.filter((_, position) => position !== index));
  };

  const add = () => {
    const label = newLabel.trim();
    const name = newName.trim() || label;

    if (!label || !name) {
      setError('Nama tampilan dan nilai divisi wajib diisi.');
      return;
    }

    const duplicate = divisions.some(
      (division) => division.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      setError(`Divisi dengan nilai "${name}" sudah ada.`);
      return;
    }

    save([...divisions, { name, label, active: true }]);
    setNewLabel('');
    setNewName('');
    setError(null);
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-primary-deep">Divisi Volunteer</h3>
          <p className="text-xs text-ink-soft">
            Pilihan divisi pada form pendaftaran volunteer anggota. Tersimpan di
            browser ini; sinkronisasi lintas perangkat belum didukung backend.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="info">{activeDivisions.length} aktif</Badge>
          <Button size="sm" variant="secondary" onClick={reset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Daftar Bawaan
          </Button>
        </div>
      </div>

      {divisions.length === 0 ? (
        <p className="text-sm text-ink-soft">
          Belum ada divisi. Tambahkan minimal satu divisi agar form pendaftaran
          volunteer bisa dipakai.
        </p>
      ) : (
        <div className="space-y-3">
          {divisions.map((division, index) => (
            <div
              key={`${division.name}-${index}`}
              className="rounded-field border border-slate-200 p-3"
            >
              <div className="grid gap-3 md:grid-cols-[1.2fr_1fr]">
                <Input
                  id={`division-label-${index}`}
                  label="Nama tampilan"
                  value={division.label}
                  onChange={(event) =>
                    patchDivision(index, { label: event.target.value })
                  }
                />
                <Input
                  id={`division-name-${index}`}
                  label="Nilai tersimpan"
                  hint="Dikirim sebagai field division"
                  value={division.name}
                  onChange={(event) =>
                    patchDivision(index, { name: event.target.value })
                  }
                />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                  <input
                    type="checkbox"
                    checked={division.active}
                    onChange={(event) =>
                      patchDivision(index, { active: event.target.checked })
                    }
                  />
                  Tampilkan di form
                </label>

                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Naikkan ${division.label}`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Turunkan ${division.label}`}
                    disabled={index === divisions.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    aria-label={`Hapus ${division.label}`}
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2 border-t border-slate-100 pt-3">
        <div className="grid gap-3 md:grid-cols-[1.2fr_1fr]">
          <Input
            id="division-new-label"
            label="Divisi baru — nama tampilan"
            placeholder="Contoh: Dokumentasi & Media"
            value={newLabel}
            onChange={(event) => {
              setNewLabel(event.target.value);
              setError(null);
            }}
          />
          <Input
            id="division-new-name"
            label="Nilai tersimpan (opsional)"
            placeholder="Kosongkan untuk memakai nama tampilan"
            value={newName}
            onChange={(event) => {
              setNewName(event.target.value);
              setError(null);
            }}
          />
        </div>

        {error ? (
          <p className="text-xs font-medium text-danger">{error}</p>
        ) : null}

        <Button size="sm" onClick={add}>
          <Plus className="h-3.5 w-3.5" aria-hidden />
          Tambah Divisi
        </Button>
      </div>
    </Card>
  );
}
