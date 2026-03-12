import { BlessingChip } from './BlessingChip';

const sampleBlessings = [
  { name: 'Sarah & Michael', message: 'Wishing you a lifetime of love and happiness! 💕' },
  { name: 'The Johnson Family', message: 'Congratulations on your special day!' },
  { name: 'David Chen', message: 'So happy for you both! May your love grow stronger every day.' },
  { name: 'Lisa & Tom', message: 'Beautiful couple, beautiful day. Cheers to forever! 🥂' },
  { name: 'Jennifer Park', message: 'Your love story inspires us all. Congratulations!' },
  { name: 'Robert & Amanda', message: 'Here is to love, laughter, and happily ever after! ✨' },
];

export function BlessingsLayer() {
  return (
    <div className="relative w-full h-96 overflow-hidden pointer-events-none">
      {sampleBlessings.map((blessing, index) => (
        <BlessingChip
          key={index}
          name={blessing.name}
          message={blessing.message}
          delay={index * 1.5}
        />
      ))}
    </div>
  );
}
