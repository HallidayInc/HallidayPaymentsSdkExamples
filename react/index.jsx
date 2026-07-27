import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  HallidayPaymentsProvider,
  useHallidayPayments,
} from '@halliday-sdk/payments/react';
import { connectSigner } from '@halliday-sdk/payments/ethers';
import { BrowserProvider } from 'ethers';

const HALLIDAY_API_KEY = '_your_api_key_here_';

if (HALLIDAY_API_KEY === '_your_api_key_here_') {
  alert('HALLIDAY_API_KEY is missing!');
}

// USDC on Base
const tokens = ['base:0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'];

const ethereum = window.ethereum || window.phantom?.ethereum;

function HallidayEventLogger() {
  const { instance } = useHallidayPayments();

  useEffect(() => {
    const offStatus = instance.on('status', (s) => console.log(`status: ${s.type}`));
    const offError = instance.on('error', (e) =>
      console.log(`error (${e.source}): ${e.message}`)
    );
    const offClose = instance.on('close', () => console.log('widget closed'));

    return () => {
      offStatus();
      offError();
      offClose();
    };
  }, [instance]);

  return null;
}

function App() {
  const { openDeposit, openWithdrawal, openActivity, updateWallets, isReady } =
    useHallidayPayments();
  const [address, setAddress] = useState(null);

  const enabled = address && isReady;

  const connect = () =>
    ethereum.request({ method: 'eth_requestAccounts' }).then(([a]) => setAddress(a));

  // Reconnect a wallet the user already approved for this page
  useEffect(() => {
    ethereum.request({ method: 'eth_accounts' }).then(([a]) => setAddress(a));
  }, []);

  // The wallet roles are functions, so they are pushed imperatively with
  // `updateWallets` rather than through the provider's declarative props.
  useEffect(() => {
    if (!address) return;
    const owner = connectSigner(() => new BrowserProvider(ethereum).getSigner(address));

    updateWallets({
      owner,
      deposit: { funders: [owner], destinationAddress: address },
      withdrawal: { funder: owner },
    });
  }, [address]);

  return (
    <div className="halliday-container">
      <HallidayEventLogger />
      <h1>Halliday SDK React.js Example</h1>
      <button onClick={connect}>{address ? 'Connected' : 'Connect wallet'}</button>
      <button disabled={!enabled} onClick={openDeposit}>Deposit with Halliday</button>
      <button disabled={!enabled} onClick={openWithdrawal}>Withdraw</button>
      <button disabled={!enabled} onClick={openActivity}>Activity</button>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <HallidayPaymentsProvider
    apiKey={HALLIDAY_API_KEY}
    deposit={{ outputs: tokens }}
    withdrawal={{ inputs: tokens }}>
    <App />
  </HallidayPaymentsProvider>
);
