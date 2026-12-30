import { Pressable, type PressableProps } from 'react-native';

type ChoiceProps = Omit<PressableProps, 'role' | 'onPress'> & { role: 'radio' | 'checkbox' | 'switch'; onPress: () => void };

/** Something to tick or choose. On web, a plain Pressable ignores the space bar unless it's a button. */
export function Choice({ onPress, ...props }: ChoiceProps) {
  return (
    <Pressable
      {...props}
      onPress={onPress}
      onKeyDown={(event) => {
        if (event.nativeEvent.key !== ' ') return;
        event.preventDefault(); // or the page scrolls
        onPress();
      }}
    />
  );
}
