import { useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MapPin,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong } from '../../lib/format'

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const keyFor = (year, monthIndex, day) =>
  `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

const icsDate = (date, time) =>
  `${date.replaceAll('-', '')}T${time.replace(':', '')}00`

export default function Agenda() {
  const { db } = useData()
  const { toast } = useToast()
  const [month, setMonth] = useState(new Date(2026, 11, 1))
  const [selected, setSelected] = useState('2026-12-24')
  const [category, setCategory] = useState('Semua')

  const categories = ['Semua', ...new Set(db.agendas.map((item) => item.category))]
  const filtered = useMemo(
    () =>
      [...db.agendas]
        .filter((item) => category === 'Semua' || item.category === category)
        .sort((a, b) =>
          `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
        ),
    [category, db.agendas],
  )

  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const firstWeekday = (new Date(year, monthIndex, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  const eventsByDate = useMemo(() => {
    const map = {}
    filtered.forEach((item) => {
      map[item.date] = [...(map[item.date] || []), item]
    })
    return map
  }, [filtered])

  const selectedEvents = filtered.filter((item) => item.date === selected)
  const upcoming = filtered.slice(0, 6)

  const changeMonth = (delta) => {
    const next = new Date(year, monthIndex + delta, 1)
    setMonth(next)
    const nextKey = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`
    const firstEvent = filtered.find((item) => item.date.startsWith(nextKey))
    setSelected(firstEvent?.date || '')
  }

  const jumpTo = (item) => {
    const [y, m] = item.date.split('-').map(Number)
    setMonth(new Date(y, m - 1, 1))
    setSelected(item.date)
  }

  const downloadIcs = (item) => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DesaKita//Agenda Desa//ID',
      'BEGIN:VEVENT',
      `UID:${item.id}@desakita.id`,
      `DTSTAMP:${icsDate(item.date, item.time)}`,
      `DTSTART:${icsDate(item.date, item.time)}`,
      `DTEND:${icsDate(item.date, item.endTime)}`,
      `SUMMARY:${item.title}`,
      `LOCATION:${item.location}`,
      `DESCRIPTION:${item.description}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ]
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`
    link.click()
    URL.revokeObjectURL(url)
    toast('Undangan kalender berhasil diunduh.')
  }

  return (
    <div className="page agenda-page">
      <section className="page-hero page-hero-cream">
        <div className="container">
          <span className="eyebrow">Agenda desa</span>
          <h1>Kegiatan di Tanjung Beringin</h1>
          <p>
            Jadwal posyandu, musyawarah, kerja bakti, dan kegiatan UMKM. Semua
            warga terbuka untuk hadir.
          </p>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="chip-row agenda-filter">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip ${category === item ? 'active' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="agenda-page-grid">
            <div className="calendar-card">
              <div className="calendar-head">
                <div>
                  <span className="eyebrow">Kalender</span>
                  <h2>
                    {new Intl.DateTimeFormat('id-ID', {
                      month: 'long',
                      year: 'numeric',
                    }).format(month)}
                  </h2>
                </div>
                <div className="calendar-nav">
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => changeMonth(-1)}
                    aria-label="Bulan sebelumnya"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => changeMonth(1)}
                    aria-label="Bulan berikutnya"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="calendar-grid calendar-weekdays">
                {DAYS.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className="calendar-grid calendar-days">
                {cells.map((day, index) => {
                  if (!day) return <span key={`empty-${index}`} className="calendar-empty" />
                  const dateKey = keyFor(year, monthIndex, day)
                  const events = eventsByDate[dateKey] || []
                  const isSelected = selected === dateKey
                  const isToday = dateKey === '2026-12-23'
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      className={`calendar-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''} ${events.length ? 'has-event' : ''}`}
                      onClick={() => setSelected(dateKey)}
                    >
                      <span>{day}</span>
                      {events.length > 0 && (
                        <small>
                          {events.length > 1 ? `${events.length} acara` : events[0].category}
                        </small>
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="calendar-detail">
                {selected ? (
                  <>
                    <h3>{dateLong(`${selected}T00:00:00`)}</h3>
                    {selectedEvents.length ? (
                      selectedEvents.map((item) => (
                        <div className="calendar-event" key={item.id}>
                          <span className="pill pill-teal">{item.category}</span>
                          <h4>{item.title}</h4>
                          <p>{item.description}</p>
                          <div className="calendar-event-meta">
                            <span>
                              <Clock size={14} /> {item.time}–{item.endTime}
                            </span>
                            <span>
                              <MapPin size={14} /> {item.location}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => downloadIcs(item)}
                          >
                            <Download size={14} /> Simpan ke kalender
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="calendar-empty-copy">
                        Tidak ada kegiatan pada tanggal ini.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="calendar-empty-copy">
                    Pilih tanggal pada kalender untuk melihat kegiatan.
                  </p>
                )}
              </div>
            </div>

            <aside className="agenda-side">
              <div className="agenda-side-head">
                <span className="eyebrow">Agenda mendatang</span>
                <h2>{filtered.length} kegiatan terjadwal</h2>
              </div>
              <div className="agenda-side-list">
                {upcoming.map((item) => (
                  <button
                    type="button"
                    className={`agenda-side-item ${selected === item.date ? 'active' : ''}`}
                    key={item.id}
                    onClick={() => jumpTo(item)}
                  >
                    <div className="agenda-date-block">
                      <strong>{item.date.slice(8, 10)}</strong>
                      <span>
                        {new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(
                          new Date(`${item.date}T00:00:00`),
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="meta-line">
                        {item.time} · {item.category}
                      </span>
                      <strong>{item.title}</strong>
                      <small>
                        <MapPin size={13} /> {item.location}
                      </small>
                    </div>
                  </button>
                ))}
              </div>
              <div className="agenda-side-note">
                <CalendarDays size={18} />
                <p>
                  Perubahan jadwal akan diumumkan melalui halaman berita dan
                  papan informasi kantor desa.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  )
}
