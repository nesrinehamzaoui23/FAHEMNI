// [IA] Dessin d'un panneau qui respecte sa forme réelle (triangle, rond, octogone, carré, feu...).
// Uniquement avec des View (pas de librairie de dessin). Le symbole court ("50", "P", "!") est écrit dedans.
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../colors';

const BLUE = '#1D4ED8';
const YELLOW = '#F5B700';

// Couleur du bord selon la catégorie du panneau
export const BORDER = {
  Interdiction: colors.red,
  Avertissement: colors.red,
  Obligation: BLUE,
  Indication: BLUE,
  Feu: colors.night,
};

// Forme selon le numéro de classe YOLO (models/yolo_classes.json)
const SHAPE_BY_CLASS = {
  0: 'stop',
  1: 'yield',
  12: 'diamond',
  17: 'lightRed',
  18: 'lightGreen',
  24: 'noStopping',
  29: 'noEntry',
  30: 'noParking',
};

// Secours : forme selon la catégorie
const SHAPE_BY_CATEGORY = {
  Avertissement: 'triangle',
  Interdiction: 'circle',
  Obligation: 'blueDisc',
  Indication: 'square',
  Feu: 'lightRed',
};

// id = class_id (catalogue) ou "yolo-12" (résultat / historique)
function classIdOf(id) {
  if (typeof id === 'number') return id;
  const m = /^yolo-(\d+)$/.exec(String(id ?? ''));
  return m ? Number(m[1]) : null;
}

function shapeOf(id, category) {
  const cid = classIdOf(id);
  if (cid != null) {
    if (SHAPE_BY_CLASS[cid]) return SHAPE_BY_CLASS[cid];
    if (cid >= 2 && cid <= 16) return 'triangle';
    if (cid >= 19 && cid <= 23) return 'square';
    if (cid >= 25 && cid <= 38) return 'circle';
    if (cid >= 39 && cid <= 46) return 'blueDisc';
  }
  return SHAPE_BY_CATEGORY[category] ?? 'circle';
}

function Label({ text, size, color, scale = 1 }) {
  const fontSize = size * scale * (text.length > 3 ? 0.22 : text.length > 2 ? 0.28 : 0.38);
  return (
    <Text style={{ fontSize, fontWeight: '800', color, textAlign: 'center' }} numberOfLines={1}>
      {text}
    </Text>
  );
}

// Triangle plein (pointe en haut ou en bas) avec l'astuce des bordures
function Tri({ w, h, color, down, style }) {
  return (
    <View
      style={[
        {
          width: 0,
          height: 0,
          borderLeftWidth: w / 2,
          borderRightWidth: w / 2,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
        },
        down ? { borderTopWidth: h, borderTopColor: color } : { borderBottomWidth: h, borderBottomColor: color },
        style,
      ]}
    />
  );
}

function Triangle({ size, text, down }) {
  const w = size;
  const h = size * 0.866; // triangle équilatéral
  const k = 0.6; // taille du triangle blanc intérieur
  const wi = w * k;
  const hi = h * k;
  // Les deux triangles partagent le même centre de gravité
  const top = down ? h / 3 - hi / 3 : (2 * h) / 3 - (2 * hi) / 3;
  return (
    <View style={{ width: w, height: h }}>
      <Tri w={w} h={h} color={colors.red} down={down} />
      <Tri w={wi} h={hi} color={colors.white} down={down} style={{ position: 'absolute', top, left: (w - wi) / 2 }} />
      {!down && (
        <View style={[StyleSheet.absoluteFill, { top: h * 0.34, alignItems: 'center', justifyContent: 'center' }]}>
          <Label text={text} size={size} color={colors.night} scale={0.9} />
        </View>
      )}
    </View>
  );
}

function Stop({ size }) {
  // Octogone rouge avec un fin bord blanc
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <OctagonShape size={size} color={colors.white} />
      <OctagonShape size={size * 0.9} color={colors.red} style={{ position: 'absolute' }} />
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Label text="STOP" size={size} color={colors.white} scale={1.15} />
      </View>
    </View>
  );
}

function OctagonShape({ size, color, style }) {
  // Octogone régulier = intersection d'un carré droit (qui coupe, overflow hidden) et d'un carré tourné de 45°
  return (
    <View style={[{ width: size, height: size, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={{ width: size, height: size, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
    </View>
  );
}

function Diamond({ size }) {
  const outer = size * 0.68;
  const inner = size * 0.42;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: outer,
          height: outer,
          backgroundColor: colors.white,
          borderWidth: Math.max(1, size * 0.02),
          borderColor: '#9AA7B5',
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View style={{ position: 'absolute', width: inner, height: inner, backgroundColor: YELLOW, transform: [{ rotate: '45deg' }] }} />
    </View>
  );
}

function Disc({ size, color, borderColor, borderRatio, children }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        borderWidth: borderColor ? size * borderRatio : 0,
        borderColor,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {children}
    </View>
  );
}

function Bar({ size, color, angle, w = 0.62, h = 0.11 }) {
  return (
    <View
      style={{
        position: 'absolute',
        width: size * w,
        height: size * h,
        backgroundColor: color,
        borderRadius: size * 0.02,
        transform: [{ rotate: `${angle}deg` }],
      }}
    />
  );
}

function TrafficLight({ size, green }) {
  const w = size * 0.48;
  const lamp = w * 0.62;
  const dim = '#3A4654';
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: w,
          height: size,
          backgroundColor: '#1F2937',
          borderRadius: w * 0.3,
          alignItems: 'center',
          justifyContent: 'space-evenly',
        }}
      >
        <View style={{ width: lamp, height: lamp, borderRadius: lamp / 2, backgroundColor: green ? dim : '#EF4444' }} />
        <View style={{ width: lamp, height: lamp, borderRadius: lamp / 2, backgroundColor: dim }} />
        <View style={{ width: lamp, height: lamp, borderRadius: lamp / 2, backgroundColor: green ? '#22C55E' : dim }} />
      </View>
    </View>
  );
}

export default function SignBadge({ value, category, size = 44, id }) {
  const text = String(value ?? '?');
  const shape = shapeOf(id, category);

  let body;
  switch (shape) {
    case 'triangle':
      body = <Triangle size={size} text={text} />;
      break;
    case 'yield':
      body = <Triangle size={size} text={text} down />;
      break;
    case 'stop':
      body = <Stop size={size} />;
      break;
    case 'diamond':
      body = <Diamond size={size} />;
      break;
    case 'lightRed':
    case 'lightGreen':
      body = <TrafficLight size={size} green={shape === 'lightGreen'} />;
      break;
    case 'noEntry':
      body = (
        <Disc size={size} color={colors.red}>
          <Bar size={size} color={colors.white} angle={0} w={0.64} h={0.17} />
        </Disc>
      );
      break;
    case 'noParking':
    case 'noStopping':
      body = (
        <Disc size={size} color={BLUE} borderColor={colors.red} borderRatio={0.13}>
          <Bar size={size} color={colors.red} angle={45} w={0.8} />
          {shape === 'noStopping' && <Bar size={size} color={colors.red} angle={-45} w={0.8} />}
        </Disc>
      );
      break;
    case 'blueDisc':
      body = (
        <Disc size={size} color={BLUE} borderColor={colors.white} borderRatio={0.05}>
          <Label text={text} size={size} color={colors.white} scale={1.1} />
        </Disc>
      );
      break;
    case 'square':
      body = (
        <View
          style={{
            width: size * 0.9,
            height: size * 0.9,
            borderRadius: size * 0.12,
            backgroundColor: BLUE,
            borderWidth: size * 0.04,
            borderColor: colors.white,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Label text={text} size={size} color={colors.white} />
        </View>
      );
      break;
    default:
      // Interdiction / limitation de vitesse : rond blanc bordé de rouge
      body = (
        <Disc size={size} color={colors.white} borderColor={colors.red} borderRatio={0.12}>
          <Label text={text} size={size} color={colors.night} />
        </Disc>
      );
  }

  return <View style={[styles.box, { width: size, height: size }]}>{body}</View>;
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
