import { useState } from 'react';

import { SubScreen } from '@/components/SubScreen';
import { Body } from '@/components/Text';
import { Choices } from '@/components/WriteForm';
import { appName } from '@/content/app';
import { textSizes } from '@/content/textSizes';
import { useTextSize } from '@/db/TextSizeProvider';

export default function TextSizeScreen() {
  const { size, changeSize } = useTextSize();
  const [failed, setFailed] = useState(false);
  return (
    <SubScreen title="Text size">
      <Body>Choose what’s comfortable to read. It changes straight away, everywhere in {appName}.</Body>
      <Choices
        title="Size"
        options={textSizes}
        chosen={size}
        onChoose={(next) => {
          setFailed(false);
          changeSize(next).catch((error: unknown) => {
            console.error('Could not save the text size', error);
            setFailed(true);
          });
        }}
      />
      {failed && <Body role="alert">That didn’t save. Please try again.</Body>}
    </SubScreen>
  );
}
