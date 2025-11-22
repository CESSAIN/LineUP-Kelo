import React from 'react';
import { Mic } from 'lucide-react';

interface Props {
  value: number;
  onChange?: (val: number) => void;
  readonly?: boolean;
  size?: number;
}

const MicrophoneRating: React.FC<Props> = ({ value, onChange, readonly = false, size = 24 }) => {
  return (
    <div className="flex space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange && onChange(star)}
          className={`transition-all duration-200 ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
        >
          <Mic
            size={size}
            className={`${
              star <= value
                ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]'
                : 'text-slate-600'
            }`}
          />
        </button>
      ))}
    </div>
  );
};

export default MicrophoneRating;