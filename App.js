import React, { useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

const { width: SCREEN_W } = Dimensions.get('window');
const THRESHOLD = 110;

const CARDS = [
  { id: '1', rank: 'A', suit: '♠', color: '#1f2937' },
  { id: '2', rank: 'K', suit: '♥', color: '#dc2626' },
  { id: '3', rank: 'Q', suit: '♣', color: '#1f2937' },
  { id: '4', rank: 'J', suit: '♦', color: '#dc2626' },
];

function CardItem({ card, index, total, onSendToBack }) {
  const isTop = index === 0;
  const pan = useRef(new Animated.ValueXY()).current;

  const gesture = Gesture.Pan()
    .enabled(isTop)
    .runOnJS(true)
    .onUpdate((e) => {
      pan.setValue({ x: e.translationX, y: e.translationY });
    })
    .onEnd((e) => {
      if (Math.abs(e.translationX) > THRESHOLD) {
        const dir = e.translationX > 0 ? 1 : -1;
        // Завдання 1: виліт карти за межі екрана
        Animated.timing(pan, {
          toValue: { x: dir * (SCREEN_W + 150), y: e.translationY },
          duration: 220,
          useNativeDriver: false,
        }).start(() => {
          // Завдання 2 (*): повернення карти під низ колоди
          onSendToBack(card.id);
          pan.setValue({ x: dir * 240, y: 30 });
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 7,
            useNativeDriver: false,
          }).start();
        });
      } else {
        // Завдання 1: повернення назад при малому зміщенні
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          friction: 6,
          useNativeDriver: false,
        }).start();
      }
    });

  const rotate = pan.x.interpolate({
    inputRange: [-250, 0, 250],
    outputRange: ['-18deg', '0deg', '18deg'],
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.card,
          {
            zIndex: total - index,
            transform: [
              { translateX: pan.x },
              { translateY: Animated.add(pan.y, index * 5) },
              { rotate },
              { scale: 1 - index * 0.035 },
            ],
          },
        ]}
      >
        <Text style={[styles.cornerTop, { color: card.color }]}>
          {card.rank}{'\n'}{card.suit}
        </Text>
        <Text style={[styles.suit, { color: card.color }]}>{card.suit}</Text>
        <Text style={[styles.cornerBottom, { color: card.color }]}>
          {card.rank}{'\n'}{card.suit}
        </Text>
      </Animated.View>
    </GestureDetector>
  );
}

export default function App() {
  const [deck, setDeck] = useState(CARDS);

  const sendToBack = (id) => {
    setDeck((prev) => {
      const target = prev.find((c) => c.id === id);
      return target ? [...prev.filter((c) => c.id !== id), target] : prev;
    });
  };

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.table}>
        <Text style={styles.hint}>Потягніть верхню карту вбік</Text>
        <View style={styles.deck}>
          {[...deck].reverse().map((card) => {
            const idx = deck.findIndex((c) => c.id === card.id);
            return (
              <CardItem
                key={card.id}
                card={card}
                index={idx}
                total={deck.length}
                onSendToBack={sendToBack}
              />
            );
          })}
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#b93840', padding: 14 },
  table: {
    flex: 1,
    backgroundColor: '#a62c34',
    borderWidth: 4,
    borderColor: '#cf4c54',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: { position: 'absolute', top: 44, color: '#fde8e8', fontSize: 15, fontWeight: '600' },
  deck: { width: 220, height: 310, alignItems: 'center', justifyContent: 'center' },
  card: {
    position: 'absolute',
    width: 210,
    height: 300,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
  },
  cornerTop: { position: 'absolute', top: 12, left: 14, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  cornerBottom: { position: 'absolute', bottom: 12, right: 14, fontSize: 17, fontWeight: '700', textAlign: 'center', transform: [{ rotate: '180deg' }] },
  suit: { fontSize: 70 },
});