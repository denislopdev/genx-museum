export type RoomHotspot = {
  id: string;
  label: string;
  x: number;
  y: number;
  exhibitId: string;
};

export type Room = {
  id: string;
  name: string;
  description: string;
  artNote: string;
  gradient: string;
  hotspots: RoomHotspot[];
};

/** Virtual rooms use CSS scene art (original) with hotspots to verified exhibits. */
export const ROOMS: Room[] = [
  {
    id: 'teen-bedroom',
    name: '1980s Teen Bedroom',
    description: 'Posters, a boombox glow, and homework half-done on the bed.',
    artNote: 'Original CSS scene illustration — not archival photography.',
    gradient: 'linear-gradient(160deg, #3a2040 0%, #1a1020 45%, #0e0a12 100%)',
    hotspots: [
      { id: 'tb1', label: 'Boombox', x: 22, y: 58, exhibitId: 'boombox' },
      { id: 'tb2', label: 'Walkman', x: 68, y: 42, exhibitId: 'walkman' },
      { id: 'tb3', label: 'Mixtape', x: 48, y: 22, exhibitId: 'mixtape' },
      { id: 'tb4', label: 'Lava lamp', x: 82, y: 55, exhibitId: 'lava-lamp' },
    ],
  },
  {
    id: 'living-room',
    name: 'Living Room',
    description: 'CRT glow, rabbit ears, and a VCR under the set.',
    artNote: 'Original CSS scene illustration — not archival photography.',
    gradient: 'linear-gradient(160deg, #3a2a18 0%, #1c140c 50%, #0c0906 100%)',
    hotspots: [
      { id: 'lr1', label: 'CRT TV', x: 50, y: 40, exhibitId: 'crt-television' },
      { id: 'lr2', label: 'VCR', x: 50, y: 68, exhibitId: 'vcr' },
      { id: 'lr3', label: 'Remote', x: 72, y: 72, exhibitId: 'remote-control' },
      { id: 'lr4', label: 'Antenna', x: 50, y: 18, exhibitId: 'antenna-tv' },
    ],
  },
  {
    id: 'computer-room',
    name: 'Computer Room',
    description: 'Beige boxes, floppy disks, and the hum of a CRT monitor.',
    artNote: 'Original CSS scene illustration — not archival photography.',
    gradient: 'linear-gradient(160deg, #1a3030 0%, #101c1c 50%, #080e0e 100%)',
    hotspots: [
      { id: 'cr1', label: 'Commodore 64', x: 40, y: 55, exhibitId: 'commodore-64' },
      { id: 'cr2', label: 'Floppy', x: 70, y: 70, exhibitId: 'floppy-disk' },
      { id: 'cr3', label: 'Monitor', x: 40, y: 30, exhibitId: 'monitor-crt' },
      { id: 'cr4', label: 'Printer', x: 78, y: 48, exhibitId: 'dot-matrix-printer' },
    ],
  },
  {
    id: 'video-rental',
    name: 'Video Rental Store',
    description: 'Friday night shelves of plastic boxes and membership cards.',
    artNote: 'Original CSS scene illustration — not archival photography.',
    gradient: 'linear-gradient(160deg, #401818 0%, #1e0e0e 50%, #0e0707 100%)',
    hotspots: [
      { id: 'vr1', label: 'VHS wall', x: 35, y: 40, exhibitId: 'vhs-tape' },
      { id: 'vr2', label: 'VHS night', x: 65, y: 45, exhibitId: 'vhs-tape' },
      { id: 'vr3', label: 'Betamax', x: 20, y: 65, exhibitId: 'betamax' },
      { id: 'vr4', label: 'LaserDisc', x: 80, y: 60, exhibitId: 'laserdisc' },
    ],
  },
  {
    id: 'playground',
    name: 'Playground',
    description: 'Metal slides, swings, and scraped knees after school.',
    artNote: 'Original CSS scene illustration — not archival photography.',
    gradient: 'linear-gradient(160deg, #2a4a28 0%, #142416 55%, #0a120a 100%)',
    hotspots: [
      { id: 'pg1', label: 'Swing', x: 30, y: 45, exhibitId: 'swing-set' },
      { id: 'pg2', label: 'Slide', x: 70, y: 40, exhibitId: 'slide' },
      { id: 'pg3', label: 'Frisbee', x: 50, y: 70, exhibitId: 'frisbee' },
      { id: 'pg4', label: 'Marbles', x: 18, y: 72, exhibitId: 'marbles' },
    ],
  },
  {
    id: 'record-shop',
    name: 'Record Shop',
    description: 'Bins of vinyl, cassette walls, and the smell of cardboard sleeves.',
    artNote: 'Original CSS scene illustration — not archival photography.',
    gradient: 'linear-gradient(160deg, #2a2438 0%, #14121c 50%, #0a090e 100%)',
    hotspots: [
      { id: 'rs1', label: 'Vinyl', x: 35, y: 50, exhibitId: 'vinyl-lp' },
      { id: 'rs2', label: 'Cassettes', x: 65, y: 55, exhibitId: 'cassette-tape' },
      { id: 'rs3', label: 'Turntable', x: 50, y: 28, exhibitId: 'record-player' },
      { id: 'rs4', label: 'CD era', x: 80, y: 40, exhibitId: 'compact-disc' },
    ],
  },
];
