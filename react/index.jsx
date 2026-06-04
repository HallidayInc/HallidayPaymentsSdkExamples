import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  openHallidayPayments,
  openWithdraw,
  openActivity,
  initializeClient,
} from '@halliday-sdk/payments';
import { connectSigner } from '@halliday-sdk/payments/ethers';
import { BrowserProvider } from 'ethers';

const HALLIDAY_API_KEY = '_your_api_key_here_';

if (HALLIDAY_API_KEY === '_your_api_key_here_') {
  alert('HALLIDAY_API_KEY is missing!');
}

const tokens = ['base:0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'];

const getEthereum = () => window.ethereum || window.phantom.ethereum;
const getSigner = () =>
  connectSigner(() => new BrowserProvider(getEthereum()).getSigner());

function App() {
  const [userWallet, setUserWallet] = useState(null);
  const [address, setAddress] = useState(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    (async () => {
      const config = { apiKey: HALLIDAY_API_KEY, outputs: tokens };
      const [existing] = await getEthereum().request({ method: 'eth_accounts' });
      if (existing) {
        const signer = getSigner();
        config.userWallet = signer;
        setUserWallet(signer);
        setAddress(existing);
        setEnabled(true);
      }
      await initializeClient(config);
    })();
  }, []);

  const onConnect = async () => {
    const [addr] = await getEthereum().request({ method: 'eth_requestAccounts' });
    setUserWallet(getSigner());
    setAddress(addr);
    setEnabled(true);
  };

  const onDeposit = () =>
    openHallidayPayments({ userWallet, destinationAddress: address });

  const onWithdraw = () =>
    openWithdraw({
      withdrawInputs: tokens,
      withdrawFunder: userWallet,
      // withdrawDestinationAddress: '0x...', // User can set this too
    });

  const onActivity = () => openActivity();

  return (
    <div className="halliday-container">
      <h1>Halliday SDK React.js Example</h1>
      <button onClick={onConnect}>Connect</button>
      <button disabled={!enabled} onClick={onDeposit}>Deposit with Halliday</button>
      <button disabled={!enabled} onClick={onWithdraw}>Withdraw</button>
      <button disabled={!enabled} onClick={onActivity}>Activity</button>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
