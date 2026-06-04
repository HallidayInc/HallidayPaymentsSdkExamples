document.addEventListener('DOMContentLoaded', async () => {
  const HALLIDAY_API_KEY = '_your_api_key_here_';
  if (HALLIDAY_API_KEY === '_your_api_key_here_') {
    alert('HALLIDAY_API_KEY is missing!');
  }
  const tokens = ['base:0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'];

  window.ethereum = window.ethereum || window.phantom.ethereum;

  const $ = (id) => document.querySelector(id);
  const getSigner = () =>
    connectSigner(() => new ethers.BrowserProvider(window.ethereum).getSigner());
  const enableActions = () => {
    $('#deposit').disabled = false;
    $('#withdraw').disabled = false;
    $('#activity').disabled = false;
  };

  const config = { apiKey: HALLIDAY_API_KEY, outputs: tokens };
  let userWallet, address;

  const [existing] = await window.ethereum.request({ method: 'eth_accounts' });
  if (existing) {
    config.userWallet = userWallet = getSigner();
    enableActions();
  }

  await hallidayPayments.initializeClient(config);

  $('#connect').addEventListener('click', async () => {
    [address] = await window.ethereum.request({ method: 'eth_requestAccounts' });
    userWallet = getSigner();
    enableActions();
  });

  $('#deposit').addEventListener('click', () => {
    hallidayPayments.openHallidayPayments({
      userWallet,
      destinationAddress: address
    });
  });

  $('#withdraw').addEventListener('click', () => {
    hallidayPayments.openWithdraw({
      withdrawInputs: tokens,
      withdrawFunder: userWallet,
      // withdrawDestinationAddress: '0x...', // User can set this too
    });
  });

  $('#activity').addEventListener('click', () => {
    hallidayPayments.openActivity();
  });
});