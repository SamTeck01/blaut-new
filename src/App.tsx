import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';

function App() {
  const { address } = useAccount();

  return (
    <>
      {address && <div>Connected as {address}</div>}
      <ConnectButton />
    </>
  );
}

export default App;
