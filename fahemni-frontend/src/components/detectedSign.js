// Affiche la zone de la photo où le modèle a trouvé le panneau (recadrage à l'affichage, sans librairie).
// box = [x1, y1, x2, y2] en pixels de la photo, renvoyé par le serveur.
import React, { useEffect, useState } from 'react';
import { View, Image } from 'react-native';

// width / height : dimensions données par la caméra ou la galerie (plus fiables), sinon lues avec Image.getSize
export default function DetectedSign({ uri, box, width, height, size = 150, radius = 16, style, fallback = null }) {
  const known = width > 0 && height > 0;
  const [read, setDim] = useState(null); // { w, h } | false si l'image ne se lit pas
  let dim = known ? { w: width, h: height } : read;

  useEffect(() => {
    if (known) return undefined;
    let alive = true;
    Image.getSize(
      uri,
      (w, h) => alive && setDim({ w, h }),
      () => alive && setDim(false)
    );
    return () => {
      alive = false;
    };
  }, [uri, known]);

  const valid = Array.isArray(box) && box.length === 4 && box[2] > box[0] && box[3] > box[1];
  if (!valid || dim === false) return fallback;
  if (!dim) return <View style={[{ width: size, height: size }, style]} />;

  const [x1, y1, x2, y2] = box;
  // Photo tournée (EXIF) : le serveur travaille sur la photo redressée -> on inverse largeur / hauteur
  if (x2 > dim.w * 1.02 || y2 > dim.h * 1.02) dim = { w: dim.h, h: dim.w };

  // Carré centré sur le panneau, avec une petite marge autour
  const side = Math.max(x2 - x1, y2 - y1) * 1.15;
  const left = (x1 + x2) / 2 - side / 2;
  const top = (y1 + y2) / 2 - side / 2;
  const scale = size / side;

  return (
    <View style={[{ width: size, height: size, borderRadius: radius, overflow: 'hidden', backgroundColor: '#1B3B5E' }, style]}>
      <Image
        source={{ uri }}
        style={{
          position: 'absolute',
          width: dim.w * scale,
          height: dim.h * scale,
          left: -left * scale,
          top: -top * scale,
        }}
      />
    </View>
  );
}
