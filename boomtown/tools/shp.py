"""Minimal ESRI shapefile + dBase reader (points, polylines, polygons). Enough for Natural Earth files."""
import struct


def read_dbf(path):
    with open(path, 'rb') as f:
        data = f.read()
    n, hlen, rlen = struct.unpack('<IHH', data[4:12])
    fields, pos = [], 32
    while data[pos] != 0x0D:
        name = data[pos:pos + 11].split(b'\0')[0].decode('ascii')
        ftype, size, dec = chr(data[pos + 11]), data[pos + 16], data[pos + 17]
        fields.append((name, ftype, size, dec))
        pos += 32
    rows = []
    for i in range(n):
        r = data[hlen + i * rlen: hlen + (i + 1) * rlen]
        o, row = 1, {}
        for name, ftype, size, dec in fields:
            raw = r[o:o + size]
            o += size
            s = raw.decode('utf-8', 'replace').replace('\x00', '').strip()
            if ftype in 'NF':
                try:
                    row[name] = float(s) if s else None
                except ValueError:
                    row[name] = None
            else:
                row[name] = s
        rows.append(row)
    return rows


def read_shp(path):
    """Returns a list of shapes: for points (x, y); for lines/polygons a list of parts, each [(x, y), ...]."""
    with open(path, 'rb') as f:
        data = f.read()
    pos, out = 100, []
    while pos + 8 <= len(data):
        clen = struct.unpack('>I', data[pos + 4:pos + 8])[0] * 2
        rec = data[pos + 8: pos + 8 + clen]
        pos += 8 + clen
        st = struct.unpack('<i', rec[:4])[0]
        if st == 0:
            out.append(None)
        elif st in (1, 11, 21):
            out.append(struct.unpack('<2d', rec[4:20]))
        elif st in (3, 5, 13, 15, 23, 25):
            nparts, npts = struct.unpack('<2i', rec[36:44])
            parts = list(struct.unpack(f'<{nparts}i', rec[44:44 + 4 * nparts])) + [npts]
            p0 = 44 + 4 * nparts
            xy = struct.unpack(f'<{2 * npts}d', rec[p0:p0 + 16 * npts])
            pts = list(zip(xy[0::2], xy[1::2]))
            out.append([pts[parts[i]:parts[i + 1]] for i in range(nparts)])
        else:
            raise ValueError(f'shape type {st} not supported')
    return out


def read(base):
    return list(zip(read_shp(base + '.shp'), read_dbf(base + '.dbf')))
