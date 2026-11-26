import {useState} from 'react';
import {FirstPersonGame} from './components/FirstPersonGame';
import {Reception, ReceptionCheckInPayload} from './components/Reception';

export default function App() {
  const [session, setSession] = useState<ReceptionCheckInPayload | null>(null);

  if (!session) {
    return <Reception onCheckIn={(payload) => setSession(payload)} />;
  }

  return (
    <FirstPersonGame
      key={`${session.unitId}-${session.roleId}-${session.entryZone}`}
      started={true}
      onStartGame={() => {}}
      assignedApartment={session.unitId}
      guestName={session.guestName}
      initialRoleId={session.roleId}
      initialEntryZone={session.entryZone}
      onReturnToReception={() => setSession(null)}
    />
  );
}
