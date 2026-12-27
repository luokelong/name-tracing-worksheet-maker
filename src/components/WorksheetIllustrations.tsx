import React from 'react';
import type { IllustrationId } from '../types/print';

export interface IllustrationPalette {
  isInkSaver: boolean;
  bodyFill: string;
  secondaryFill: string;
  accentFill: string;
  highlightFill: string;
  cheekFill: string;
  detailStroke: string;
  inkStroke: string;
}

export interface IllustrationOption {
  id: IllustrationId;
  label: string;
}

export const ILLUSTRATION_OPTIONS: IllustrationOption[] = [
  { id: 'dinosaur', label: 'Dinosaur' },
  { id: 'unicorn', label: 'Unicorn' },
  { id: 'rocket', label: 'Rocket' },
  { id: 'bear', label: 'Bear' },
  { id: 'none', label: 'None' },
];

interface WorksheetIllustrationProps {
  illustrationId: IllustrationId;
  x: number;
  y: number;
  width: number;
  height: number;
  palette: IllustrationPalette;
}

/**
 * Pure-SVG flat-vector illustrations (no filters, no gradients, no clip-path,
 * no Tailwind classes) rendered cleanly for both live preview and svg2pdf.js export.
 * Base artboard for every character is 240 x 180.
 */
export function WorksheetIllustration({
  illustrationId,
  x,
  y,
  width,
  height,
  palette,
}: WorksheetIllustrationProps) {
  if (illustrationId === 'none') {
    return null;
  }

  const baseW = 240;
  const baseH = 180;
  const scale = Math.min(width / baseW, height / baseH);
  const drawW = baseW * scale;
  const drawH = baseH * scale;
  const offsetX = x + (width - drawW) / 2;
  const offsetY = y + (height - drawH) / 2;

  const outlineColor = palette.isInkSaver ? palette.inkStroke : 'none';
  const outlineWidth = palette.isInkSaver ? 2.1 : 0;

  return (
    <g transform={`translate(${offsetX.toFixed(2)} ${offsetY.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      {illustrationId === 'dinosaur' ? (
        <g>
          {/* Back dorsal plates (3 rounded plates on back dome) */}
          <path
            d="M 74 96 C 69 83 78 75 88 83 L 91 90 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />
          <path
            d="M 94 87 C 94 72 108 71 112 85 L 111 89 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />
          <path
            d="M 116 90 C 122 77 135 81 132 95 L 128 99 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Head & upper-neck dorsal crest plates (5 small rounded bumps) */}
          <ellipse
            cx={145}
            cy={43}
            rx={4.5}
            ry={6.5}
            transform="rotate(-55 145 43)"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          <ellipse
            cx={149}
            cy={31}
            rx={4.8}
            ry={6.8}
            transform="rotate(-40 149 31)"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          <ellipse
            cx={156}
            cy={22}
            rx={4.6}
            ry={6.5}
            transform="rotate(-22 156 22)"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          <ellipse
            cx={167}
            cy={18}
            rx={4.2}
            ry={6.0}
            transform="rotate(0 167 18)"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          <ellipse
            cx={176}
            cy={20}
            rx={3.8}
            ry={5.2}
            transform="rotate(20 176 20)"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />

          {/* Main brontosaurus silhouette: tail -> dome back -> long neck -> friendly head -> legs */}
          <path
            d="M 38 117
               C 44 128 56 130 62 121
               C 70 107 79 86 105 86
               C 122 86 133 96 138 106
               C 141 85 144 54 148 36
               C 151 24 162 19 175 21
               C 188 23 196 34 195 45
               C 194 56 183 63 171 61
               C 167 60 164 59 162 58
               C 163 82 164 114 161 131
               C 159 144 150 151 138 153
               L 138 168
               L 120 168
               L 120 154
               L 92 154
               L 92 168
               L 74 168
               L 74 152
               C 55 150 40 137 38 117 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Foot pads / toenail bars at bottom of each leg */}
          <rect
            x={75}
            y={165}
            width={16}
            height={4}
            rx={2}
            fill={palette.isInkSaver ? palette.inkStroke : palette.secondaryFill}
          />
          <rect
            x={121}
            y={165}
            width={16}
            height={4}
            rx={2}
            fill={palette.isInkSaver ? palette.inkStroke : palette.secondaryFill}
          />

          {/* Friendly eyes */}
          <circle
            cx={171}
            cy={31}
            r={3.5}
            fill="#FFFFFF"
            stroke={palette.isInkSaver ? palette.inkStroke : 'none'}
            strokeWidth={palette.isInkSaver ? 1.2 : 0}
          />
          <circle cx={172} cy={31} r={1.8} fill={palette.detailStroke} />
          <circle
            cx={181}
            cy={31}
            r={3.2}
            fill="#FFFFFF"
            stroke={palette.isInkSaver ? palette.inkStroke : 'none'}
            strokeWidth={palette.isInkSaver ? 1.2 : 0}
          />
          <circle cx={182} cy={31} r={1.6} fill={palette.detailStroke} />

          {/* Tiny nostrils */}
          <circle cx={187} cy={42} r={1.3} fill={palette.detailStroke} />
          <circle cx={191} cy={42} r={1.3} fill={palette.detailStroke} />

          {/* Warm smile */}
          <path
            d="M 164 46 C 166 56 179 58 189 54"
            fill="none"
            stroke={palette.detailStroke}
            strokeWidth={1.7}
            strokeLinecap="round"
          />

          {/* Decorative speckles along back and neck (white on color themes, subtle outline dots on ink-saver) */}
          {[
            [62, 127, 2.4, 1.3, -25],
            [70, 117, 2.5, 1.3, -45],
            [77, 106, 2.6, 1.4, -35],
            [86, 97, 2.7, 1.4, -20],
            [97, 93, 2.8, 1.4, 0],
            [108, 93, 2.8, 1.4, 12],
            [118, 97, 2.6, 1.4, 25],
            [127, 104, 2.5, 1.3, 35],
            [88, 108, 2.4, 1.3, -15],
            [102, 102, 2.5, 1.3, 8],
            [114, 106, 2.4, 1.3, 20],
            [142, 116, 2.2, 1.3, -75],
            [144, 103, 2.2, 1.3, -80],
            [146, 90, 2.2, 1.3, -82],
            [148, 76, 2.2, 1.3, -82],
            [150, 62, 2.2, 1.3, -78],
            [152, 49, 2.1, 1.2, -70],
            [155, 38, 2.0, 1.2, -50],
          ].map(([cx, cy, rx, ry, rot], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              transform={`rotate(${rot} ${cx} ${cy})`}
              fill={palette.isInkSaver ? '#FFFFFF' : palette.highlightFill}
              stroke={palette.isInkSaver ? palette.inkStroke : 'none'}
              strokeWidth={palette.isInkSaver ? 1.1 : 0}
            />
          ))}
        </g>
      ) : illustrationId === 'unicorn' ? (
        <g>
          {/* Decorative sparkles around unicorn */}
          <path
            d="M 48 44 L 51 52 L 59 55 L 51 58 L 48 66 L 45 58 L 37 55 L 45 52 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />
          <path
            d="M 192 48 L 194 54 L 200 56 L 194 58 L 192 64 L 190 58 L 184 56 L 190 54 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />
          <circle
            cx={182}
            cy={124}
            r={4}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />

          {/* Flowing rainbow/pastel tail */}
          <path
            d="M 76 112 C 50 106 38 124 44 144 C 52 138 64 136 74 128 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />
          <path
            d="M 74 120 C 55 120 48 134 54 148 C 62 142 70 138 78 131 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Back mane tuft */}
          <path
            d="M 122 50 C 102 56 96 76 106 94 C 114 86 122 80 128 72 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Golden spiral horn */}
          <path
            d="M 150 42 L 172 12 L 164 49 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />
          <line
            x1={156}
            y1={35}
            x2={166}
            y2={39}
            stroke={palette.isInkSaver ? palette.inkStroke : '#FFFFFF'}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <line
            x1={162}
            y1={25}
            x2={169}
            y2={28}
            stroke={palette.isInkSaver ? palette.inkStroke : '#FFFFFF'}
            strokeWidth={1.6}
            strokeLinecap="round"
          />

          {/* Unicorn body & neck */}
          <path
            d="M 76 102
               C 76 92 92 92 118 92
               L 124 58
               C 127 44 139 38 152 40
               C 164 42 178 52 180 64
               C 182 74 172 80 160 79
               L 148 77
               L 148 114
               C 148 130 144 139 138 142
               L 138 166
               L 123 166
               L 123 144
               L 96 144
               L 96 166
               L 81 166
               L 81 139
               C 76 132 76 118 76 102 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Hooves */}
          <rect
            x={81}
            y={159}
            width={15}
            height={7}
            rx={2}
            fill={palette.isInkSaver ? palette.inkStroke : palette.secondaryFill}
          />
          <rect
            x={123}
            y={159}
            width={15}
            height={7}
            rx={2}
            fill={palette.isInkSaver ? palette.inkStroke : palette.secondaryFill}
          />

          {/* Ear */}
          <path
            d="M 134 42 L 130 23 L 146 38 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Forelock mane */}
          <path
            d="M 142 39 C 148 33 158 35 160 44 C 152 45 145 45 142 39 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />

          {/* Cute eye, rosy cheek, smile */}
          <circle cx={155} cy={57} r={3} fill={palette.detailStroke} />
          <circle cx={156} cy={56} r={1} fill="#FFFFFF" />
          <ellipse
            cx={164}
            cy={66}
            rx={5}
            ry={3}
            fill={palette.isInkSaver ? 'none' : palette.cheekFill}
            stroke={palette.isInkSaver ? palette.inkStroke : 'none'}
            strokeWidth={palette.isInkSaver ? 1 : 0}
          />
          <path
            d="M 164 72 C 168 75 174 74 176 70"
            fill="none"
            stroke={palette.detailStroke}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      ) : illustrationId === 'rocket' ? (
        <g>
          {/* Decorative stars and planet */}
          <path
            d="M 52 38 L 55 46 L 63 49 L 55 52 L 52 60 L 49 52 L 41 49 L 49 46 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />
          <path
            d="M 186 42 L 188 48 L 194 50 L 188 52 L 186 58 L 184 52 L 178 50 L 184 48 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />
          <circle
            cx={182}
            cy={116}
            r={9}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.8 : 0}
          />
          <ellipse
            cx={182}
            cy={116}
            rx={16}
            ry={4.5}
            transform="rotate(-18 182 116)"
            fill="none"
            stroke={palette.isInkSaver ? palette.inkStroke : palette.accentFill}
            strokeWidth={2}
          />
          <circle
            cx={60}
            cy={118}
            r={3.5}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.4 : 0}
          />

          {/* Flame exhaust */}
          <path
            d="M 106 138 C 102 152 111 164 120 172 C 129 164 138 152 134 138 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />
          <path
            d="M 113 139 C 112 148 116 155 120 160 C 124 155 128 148 127 139 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.highlightFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.4 : 0}
          />

          {/* Side fins */}
          <path
            d="M 92 98 L 66 126 L 72 140 L 96 130 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />
          <path
            d="M 148 98 L 174 126 L 168 140 L 144 130 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Rocket hull */}
          <path
            d="M 120 14
               C 141 34 152 66 150 112
               L 142 138
               L 98 138
               L 90 112
               C 88 66 99 34 120 14 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Nose cone band */}
          <path
            d="M 103 44 C 114 48 126 48 137 44 C 132 31 126 21 120 14 C 114 21 108 31 103 44 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Lower stripe */}
          <path
            d="M 94 122 L 146 122 L 142 138 L 98 138 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
            strokeLinejoin="round"
          />

          {/* Porthole window */}
          <circle
            cx={120}
            cy={78}
            r={18}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.highlightFill}
            stroke={palette.isInkSaver ? palette.inkStroke : palette.secondaryFill}
            strokeWidth={palette.isInkSaver ? 2.2 : 4}
          />
          <circle
            cx={114}
            cy={72}
            r={4}
            fill={palette.isInkSaver ? 'none' : '#FFFFFF'}
            stroke={palette.isInkSaver ? palette.inkStroke : 'none'}
            strokeWidth={1.2}
          />
        </g>
      ) : (
        /* Friendly Bear */
        <g>
          {/* Round ears */}
          <circle
            cx={82}
            cy={46}
            r={18}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          <circle
            cx={82}
            cy={46}
            r={9}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />
          <circle
            cx={158}
            cy={46}
            r={18}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          <circle
            cx={158}
            cy={46}
            r={9}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />

          {/* Sitting body */}
          <ellipse
            cx={120}
            cy={132}
            rx={44}
            ry={36}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          {/* Cozy belly patch */}
          <ellipse
            cx={120}
            cy={135}
            rx={26}
            ry={23}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.highlightFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />

          {/* Arms */}
          <ellipse
            cx={76}
            cy={124}
            rx={14}
            ry={20}
            transform="rotate(24 76 124)"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          <ellipse
            cx={164}
            cy={124}
            rx={14}
            ry={20}
            transform="rotate(-24 164 124)"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />

          {/* Feet */}
          <ellipse
            cx={88}
            cy={160}
            rx={17}
            ry={11}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />
          <ellipse
            cx={152}
            cy={160}
            rx={17}
            ry={11}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />

          {/* Head */}
          <circle
            cx={120}
            cy={74}
            r={42}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.bodyFill}
            stroke={outlineColor}
            strokeWidth={outlineWidth}
          />

          {/* Snout */}
          <ellipse
            cx={120}
            cy={84}
            rx={18}
            ry={14}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.highlightFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />

          {/* Eyes */}
          <circle cx={104} cy={67} r={3.8} fill={palette.detailStroke} />
          <circle cx={105} cy={66} r={1.2} fill="#FFFFFF" />
          <circle cx={136} cy={67} r={3.8} fill={palette.detailStroke} />
          <circle cx={137} cy={66} r={1.2} fill="#FFFFFF" />

          {/* Cheeks */}
          <ellipse
            cx={91}
            cy={79}
            rx={6}
            ry={3.5}
            fill={palette.isInkSaver ? 'none' : palette.cheekFill}
          />
          <ellipse
            cx={149}
            cy={79}
            rx={6}
            ry={3.5}
            fill={palette.isInkSaver ? 'none' : palette.cheekFill}
          />

          {/* Nose & happy smile */}
          <ellipse cx={120} cy={78} rx={6.5} ry={4.5} fill={palette.detailStroke} />
          <path
            d="M 120 82 L 120 88 M 112 89 C 115 94 125 94 128 89"
            fill="none"
            stroke={palette.detailStroke}
            strokeWidth={1.9}
            strokeLinecap="round"
          />

          {/* Little bowtie scarf accent */}
          <polygon
            points="106,108 120,115 106,122"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
            strokeLinejoin="round"
          />
          <polygon
            points="134,108 120,115 134,122"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.secondaryFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
            strokeLinejoin="round"
          />
          <circle
            cx={120}
            cy={115}
            r={4}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentFill}
            stroke={outlineColor}
            strokeWidth={palette.isInkSaver ? 1.5 : 0}
          />
        </g>
      )}
    </g>
  );
}
