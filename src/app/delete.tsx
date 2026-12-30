import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { SubScreen } from '@/components/SubScreen';
import { Body } from '@/components/Text';
import { appName } from '@/content/app';
import { useDatabase } from '@/db/DatabaseProvider';
import { deleteEverything } from '@/db/deleteEverything';
import { restart } from '@/state/restart';
import { useTapGuard } from '@/state/useTapGuard';

export default function DeleteScreen() {
  const router = useRouter();
  const database = useDatabase();
  const guard = useTapGuard();
  const [sure, setSure] = useState(false);
  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);

  const deleteAll = async () => {
    if (database.status !== 'ready' || working) return;
    setWorking(true);
    try {
      await deleteEverything(database.db);
      restart();
    } catch (error) {
      console.error('Could not delete everything', error);
      setFailed(true);
      setWorking(false);
    }
  };

  if (database.status === 'unavailable') {
    return (
      <SubScreen title="Delete all my data">
        <Body>This page can’t save, so there is nothing to delete here.</Body>
      </SubScreen>
    );
  }

  return (
    <SubScreen title="Delete all my data" moment={sure ? 'sure' : 'first'}>
      {sure ? (
        <>
          <Body role="alert">Are you sure? Everything will be gone, and nobody can get it back.</Body>
          <Button label="Keep my data" onPress={() => guard('delete', () => router.dismissTo('/you'))} />
          <Button
            look="quiet"
            label="Yes, delete everything"
            disabled={working}
            onPress={() => guard('delete', () => void deleteAll())}
          />
          {failed && <Body role="alert">That didn’t work. Nothing was deleted, so please try again.</Body>}
        </>
      ) : (
        <>
          <Body>
            This removes your focus, habits, goals, journal, locked entries and passcode from this device. {appName} will open
            as if for the first time.
          </Body>
          <Body>This can’t be undone. If you might want your words later, save a copy first.</Body>
          <Button label="Save a copy first" onPress={() => router.push('/copy')} />
          <Button look="quiet" label="Delete everything" onPress={() => guard('delete', () => setSure(true))} />
        </>
      )}
    </SubScreen>
  );
}
