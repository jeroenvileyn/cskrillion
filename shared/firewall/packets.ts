// A packet has a colour, a shape and a port. There are few enough (128) to give every one a number, 0 to 127.

export const COLORS = ["red", "blue", "yellow", "white"] as const;
export const SHAPES = ["circle", "square", "triangle", "diamond"] as const;
export const PORTS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const PACKETS = COLORS.length * SHAPES.length * PORTS.length;

/** Which of the three properties: colour, shape or port. */
export type Attr = 0 | 1 | 2;
export const ATTR_NAMES = ["colour", "shape", "port"] as const;

/** Indexes into COLORS, SHAPES and PORTS. */
export type Packet = readonly [color: number, shape: number, port: number];

export const packetId = ([color, shape, port]: Packet) => (color * SHAPES.length + shape) * PORTS.length + port;

export function packetOf(id: number): Packet {
  const kind = Math.floor(id / PORTS.length);
  return [Math.floor(kind / SHAPES.length), kind % SHAPES.length, id % PORTS.length];
}

export function packetName(id: number): string {
  const [color, shape, port] = packetOf(id);
  return `${COLORS[color]} ${SHAPES[shape]}, port ${PORTS[port]}`;
}

export const isPacketId = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < PACKETS;
