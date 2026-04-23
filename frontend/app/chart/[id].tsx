import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import Svg, { Path, Line, Text as SvgText, Circle } from 'react-native-svg';
import ScreenHeader from '../../src/components/ScreenHeader';
import Avatar from '../../src/components/Avatar';
import { api, Child, WeightEntry, formatAge } from '../../src/api';
import { COLORS, RADIUS, SHADOW } from '../../src/theme';

type Mode = 'BB/U' | 'TB/U' | 'BB/TB';

// Simplified WHO-style growth percentile bands (0-24 months)
// Each array represents values at months [0,3,6,9,12,15,18,21,24]
const BANDS = {
  'BB/U': {
    perempuan: {
      lebih: [4.2, 6.9, 9.0, 10.5, 11.5, 12.4, 13.2, 13.9, 14.6],
      normalUp: [3.9, 6.1, 7.9, 9.3, 10.4, 11.3, 12.1, 12.8, 13.5],
      normalLow: [2.8, 4.8, 6.3, 7.4, 8.3, 9.1, 9.7, 10.3, 10.9],
      kurang: [2.4, 4.2, 5.5, 6.5, 7.3, 8.0, 8.6, 9.1, 9.6],
      sangat: [2.0, 3.6, 4.7, 5.6, 6.3, 6.9, 7.4, 7.9, 8.3],
    },
    'laki-laki': {
      lebih: [4.4, 7.5, 9.5, 10.9, 12.0, 13.0, 13.9, 14.7, 15.5],
      normalUp: [4.0, 6.7, 8.4, 9.7, 10.8, 11.7, 12.5, 13.3, 14.0],
      normalLow: [3.0, 5.1, 6.7, 7.9, 8.9, 9.7, 10.5, 11.1, 11.8],
      kurang: [2.5, 4.4, 5.7, 6.8, 7.7, 8.5, 9.2, 9.8, 10.4],
      sangat: [2.1, 3.7, 4.9, 5.9, 6.6, 7.3, 7.8, 8.4, 8.9],
    },
  },
  'TB/U': {
    perempuan: {
      lebih: [52, 61, 68, 73, 77, 81, 84, 87, 90],
      normalUp: [51, 59, 66, 71, 75, 78, 82, 85, 88],
      normalLow: [46, 55, 60, 65, 69, 72, 75, 78, 81],
      kurang: [44, 53, 58, 63, 67, 70, 73, 76, 78],
      sangat: [43, 51, 56, 61, 64, 67, 70, 73, 75],
    },
    'laki-laki': {
      lebih: [53, 63, 70, 75, 79, 82, 86, 89, 92],
      normalUp: [52, 61, 68, 73, 77, 80, 84, 87, 90],
      normalLow: [47, 56, 62, 67, 71, 74, 77, 80, 82],
      kurang: [45, 54, 60, 65, 69, 72, 75, 78, 80],
      sangat: [44, 52, 58, 63, 66, 69, 72, 75, 77],
    },
  },
};

const AGE_POINTS = [0, 3, 6, 9, 12, 15, 18, 21, 24];
const WIDTH = Dimensions.get('window').width - 48;
const HEIGHT = 260;
const PAD_L = 36;
const PAD_B = 28;
const PAD_T = 12;
const PAD_R = 12;

function ageMonthsBetween(birth: string, at: string): number {
  const bd = new Date(birth);
  const ad = new Date(at);
  return Math.max(0, (ad.getFullYear() - bd.getFullYear()) * 12 + (ad.getMonth() - bd.getMonth()) + (ad.getDate() - bd.getDate()) / 30);
}

export default function Chart() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [child, setChild] = useState<Child | null>(null);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [mode, setMode] = useState<Mode>('BB/U');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!id) return;
      const [c, ws] = await Promise.all([api.getChild(id), api.listWeights(id)]);
      setChild(c);
      setWeights(ws);
      setLoading(false);
    })();
  }, [id]);

  const chart = useMemo(() => {
    if (!child) return null;
    const gender = child.gender === 'laki-laki' ? 'laki-laki' : 'perempuan';

    let bands: any;
    let yLabel = 'Berat Badan (kg)';
    let xLabel = 'Umur (Bulan)';
    if (mode === 'BB/U') bands = BANDS['BB/U'][gender];
    else if (mode === 'TB/U') { bands = BANDS['TB/U'][gender]; yLabel = 'Tinggi Badan (cm)'; }
    else { bands = BANDS['BB/U'][gender]; yLabel = 'Berat Badan (kg)'; xLabel = 'Tinggi Badan (cm)'; }

    // Compute data points
    const points: { x: number; y: number }[] = [];
    weights.forEach((w) => {
      if (mode === 'BB/U') {
        const months = ageMonthsBetween(child.birth_date, w.date);
        points.push({ x: months, y: w.weight_kg });
      } else if (mode === 'TB/U') {
        if (w.height_cm) {
          const months = ageMonthsBetween(child.birth_date, w.date);
          points.push({ x: months, y: w.height_cm });
        }
      } else {
        if (w.height_cm) points.push({ x: w.height_cm, y: w.weight_kg });
      }
    });

    // Determine Y range
    const maxBand = Math.max(...bands.lebih);
    const minBand = Math.min(...bands.sangat);
    const maxData = points.length > 0 ? Math.max(...points.map((p) => p.y)) : 0;
    const yMax = Math.ceil(Math.max(maxBand, maxData) * 1.05);
    const yMin = Math.floor(Math.min(minBand, points.length > 0 ? Math.min(...points.map(p => p.y)) : minBand) * 0.95);

    const xMin = mode === 'BB/TB' ? 40 : 0;
    const xMax = mode === 'BB/TB' ? 100 : 24;

    const w = WIDTH - PAD_L - PAD_R;
    const h = HEIGHT - PAD_T - PAD_B;
    const sx = (x: number) => PAD_L + ((x - xMin) / (xMax - xMin)) * w;
    const sy = (y: number) => PAD_T + h - ((y - yMin) / (yMax - yMin)) * h;

    const buildPath = (vals: number[]) => {
      return AGE_POINTS.map((a, i) => `${i === 0 ? 'M' : 'L'} ${sx(a).toFixed(1)} ${sy(vals[i]).toFixed(1)}`).join(' ');
    };

    const dataPath = points
      .slice()
      .sort((a, b) => a.x - b.x)
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
      .join(' ');

    const yTicks = 6;
    const xTicks = mode === 'BB/TB' ? [40, 55, 70, 85, 100] : [0, 3, 6, 9, 12, 15, 18, 21, 24];

    // Classification based on latest point vs bands (BB/U mode only)
    let zone: { label: string; color: string } | null = null;
    if (mode === 'BB/U' && points.length > 0) {
      const last = points.sort((a, b) => a.x - b.x)[points.length - 1];
      const idx = AGE_POINTS.reduce((acc, a, i) => Math.abs(a - last.x) < Math.abs(AGE_POINTS[acc] - last.x) ? i : acc, 0);
      if (last.y > bands.lebih[idx]) zone = { label: 'Lebih', color: COLORS.primary };
      else if (last.y >= bands.normalLow[idx] && last.y <= bands.normalUp[idx]) zone = { label: 'Normal', color: COLORS.green };
      else if (last.y >= bands.kurang[idx]) zone = { label: 'Kurang', color: COLORS.orange };
      else if (last.y >= bands.sangat[idx]) zone = { label: 'Kurang', color: COLORS.orange };
      else zone = { label: 'Sangat Kurang', color: COLORS.red };
      if (last.y > bands.normalUp[idx] && last.y <= bands.lebih[idx]) zone = { label: 'Normal', color: COLORS.green };
    }

    return { bands, sx, sy, yMax, yMin, xMin, xMax, dataPath, buildPath, points, xTicks, yTicks, yLabel, xLabel, zone };
  }, [child, weights, mode]);

  if (loading || !child || !chart) {
    return (
      <SafeAreaView edges={['top']} style={styles.safe}>
        <ScreenHeader title="Grafik KMS" />
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  const { bands, sx, sy, yMax, yMin, xTicks, dataPath, buildPath, points, yLabel, xLabel, zone } = chart;

  const yTickVals: number[] = [];
  for (let i = 0; i <= 6; i++) yTickVals.push(Math.round(yMin + (yMax - yMin) * (i / 6)));

  return (
    <SafeAreaView testID="chart-screen" edges={['top']} style={styles.safe}>
      <ScreenHeader title="Grafik KMS" rightIcon="calendar-outline" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={styles.modeRow}>
          {(['BB/U', 'TB/U', 'BB/TB'] as Mode[]).map((m) => (
            <TouchableOpacity
              testID={`mode-${m}`}
              key={m}
              onPress={() => setMode(m)}
              style={[styles.modeTab, mode === m && styles.modeTabActive]}
            >
              <Text style={[styles.modeText, mode === m && { color: COLORS.white }]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.childBar}>
          <Avatar gender={child.gender} size={48} />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.childName}>{child.name}</Text>
            <Text style={styles.childMeta}>{child.gender === 'laki-laki' ? 'Laki-laki' : 'Perempuan'}, {formatAge(child.birth_date)}</Text>
          </View>
        </View>

        <View style={styles.chartCard}>
          <Svg width={WIDTH} height={HEIGHT}>
            {/* Band paths (filled curves approximation using stroke) */}
            <Path d={buildPath(bands.sangat)} stroke={COLORS.red} strokeWidth={1.5} fill="none" strokeDasharray="4,3" />
            <Path d={buildPath(bands.kurang)} stroke={COLORS.orange} strokeWidth={1.5} fill="none" />
            <Path d={buildPath(bands.normalLow)} stroke={COLORS.green} strokeWidth={2} fill="none" />
            <Path d={buildPath(bands.normalUp)} stroke={COLORS.green} strokeWidth={2} fill="none" />
            <Path d={buildPath(bands.lebih)} stroke={COLORS.primary} strokeWidth={1.5} fill="none" />

            {/* Y grid + labels */}
            {yTickVals.map((v, i) => (
              <React.Fragment key={`y${i}`}>
                <Line x1={PAD_L} y1={sy(v)} x2={WIDTH - PAD_R} y2={sy(v)} stroke="#F0E0E6" strokeWidth={0.5} />
                <SvgText x={PAD_L - 6} y={sy(v) + 3} fontSize={9} fill={COLORS.textMuted} textAnchor="end">{v}</SvgText>
              </React.Fragment>
            ))}
            {/* X labels */}
            {xTicks.map((x, i) => (
              <SvgText key={`x${i}`} x={sx(x)} y={HEIGHT - PAD_B + 14} fontSize={9} fill={COLORS.textMuted} textAnchor="middle">{x}</SvgText>
            ))}
            {/* Axis titles */}
            <SvgText x={WIDTH / 2} y={HEIGHT - 2} fontSize={10} fill={COLORS.text} textAnchor="middle">{xLabel}</SvgText>

            {/* Data line and points */}
            {points.length > 0 && <Path d={dataPath} stroke={COLORS.primary} strokeWidth={2.5} fill="none" />}
            {points.map((p, i) => (
              <Circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4} fill={COLORS.primary} stroke="#fff" strokeWidth={1.5} />
            ))}
          </Svg>
          <Text style={styles.axisY}>{yLabel}</Text>

          <View style={styles.legend}>
            <LegendDot color={COLORS.primary} label="Lebih" />
            <LegendDot color={COLORS.green} label="Normal" />
            <LegendDot color={COLORS.orange} label="Kurang" />
            <LegendDot color={COLORS.red} label="Sangat Kurang" />
          </View>

          {mode === 'BB/U' && zone && (
            <View style={styles.zoneBox}>
              <Text style={styles.zoneLabel}>Berat badan {child.name} berada di zona</Text>
              <Text style={[styles.zoneValue, { color: zone.color }]}>{zone.label}</Text>
            </View>
          )}
          {points.length === 0 && (
            <Text style={styles.noData}>Belum ada data untuk ditampilkan pada mode {mode}.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  modeRow: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: RADIUS.pill, padding: 4, ...SHADOW },
  modeTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: RADIUS.pill },
  modeTabActive: { backgroundColor: COLORS.primary },
  modeText: { fontWeight: '700', color: COLORS.text },
  childBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.pinkBg, padding: 12, borderRadius: RADIUS.lg, marginTop: 14 },
  childName: { fontWeight: '800', color: COLORS.primary, fontSize: 15 },
  childMeta: { color: COLORS.text, marginTop: 2, fontSize: 12 },
  chartCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 12, marginTop: 14, ...SHADOW },
  axisY: { position: 'absolute', left: -14, top: HEIGHT / 2, transform: [{ rotate: '-90deg' }], fontSize: 10, color: COLORS.textMuted },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 11, color: COLORS.text },
  zoneBox: { marginTop: 12, padding: 12, backgroundColor: '#F9F9F9', borderRadius: RADIUS.md, alignItems: 'center' },
  zoneLabel: { fontSize: 13, color: COLORS.text },
  zoneValue: { fontSize: 18, fontWeight: '800', marginTop: 2 },
  noData: { marginTop: 12, textAlign: 'center', color: COLORS.textMuted },
});
