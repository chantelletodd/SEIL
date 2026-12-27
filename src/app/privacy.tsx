import { Note } from '@/components/Note';
import { SubScreen } from '@/components/SubScreen';

export default function PrivacyScreen() {
  return (
    <SubScreen title="Privacy">
      <Note title="What’s saved">
        Your focus crystals, habits, goals, feelings and journal entries, and when you added them.
      </Note>
      <Note title="Where it stays">
        Only on this device, in this browser or home screen app. There are no accounts, no ads and no tracking, and
        nothing you write is sent to us.
      </Note>
      <Note title="Loading the app">
        Séil opens from the web. Like any website, the company that hosts it can see ordinary visit details, such as
        your IP address.
      </Note>
      <Note title="Locked entries">
        The passcode hides entries from someone holding your phone. It isn’t strong security, so think of it as a
        closed drawer, not a safe.
      </Note>
      <Note title="Keeping it safe">
        Removing Séil from your home screen or clearing your browser’s data can delete everything. Nobody can get it
        back for you, so save a copy now and then if it matters to you.
      </Note>
    </SubScreen>
  );
}
