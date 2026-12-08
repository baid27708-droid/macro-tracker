import { View } from 'react-native';

export type IconName = 'today' | 'add' | 'stats' | 'settings';

interface Props {
  name: IconName;
  color: string;
  size?: number;
}

/** 纯 View 画的线性图标，不依赖图标字体库 */
export function Icon({ name, color, size = 22 }: Props) {
  if (name === 'today') {
    const w = size * 0.8;
    const h = size * 0.74;
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: w,
            height: h,
            borderRadius: w * 0.22,
            borderWidth: 1.6,
            borderColor: color,
            overflow: 'hidden',
          }}
        >
          <View style={{ height: h * 0.26, backgroundColor: color }} />
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-evenly',
            }}
          >
            {[0, 1].map((i) => (
              <View
                key={i}
                style={{
                  width: w * 0.14,
                  height: w * 0.14,
                  borderRadius: w * 0.07,
                  backgroundColor: color,
                  opacity: 0.55,
                }}
              />
            ))}
          </View>
        </View>
      </View>
    );
  }

  if (name === 'add') {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.6,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            position: 'absolute',
            width: size * 0.44,
            height: 1.6,
            borderRadius: 1,
            backgroundColor: color,
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 1.6,
            height: size * 0.44,
            borderRadius: 1,
            backgroundColor: color,
          }}
        />
      </View>
    );
  }

  if (name === 'stats') {
    const heights = [0.5, 0.78, 1];
    return (
      <View
        style={{
          width: size,
          height: size,
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: size * 0.1,
        }}
      >
        {heights.map((ratio, i) => (
          <View
            key={i}
            style={{
              width: size * 0.17,
              height: size * 0.8 * ratio,
              borderRadius: size * 0.085,
              backgroundColor: color,
              opacity: i === 2 ? 1 : 0.5,
            }}
          />
        ))}
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size, justifyContent: 'center', gap: size * 0.17 }}>
      {[0.62, 0.34].map((ratio, i) => (
        <View
          key={i}
          style={{ flexDirection: 'row', alignItems: 'center', height: size * 0.16 }}
        >
          <View
            style={{
              width: size * 0.34 * ratio * 2,
              height: 1.6,
              borderRadius: 1,
              backgroundColor: color,
            }}
          />
          <View
            style={{
              width: size * 0.16,
              height: size * 0.16,
              borderRadius: size * 0.08,
              backgroundColor: color,
              marginHorizontal: size * 0.03,
            }}
          />
          <View style={{ flex: 1, height: 1.6, borderRadius: 1, backgroundColor: color }} />
        </View>
      ))}
    </View>
  );
}
