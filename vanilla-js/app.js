document.addEventListener('DOMContentLoaded', async () => {
  const HALLIDAY_API_KEY = '_your_api_key_here_';
  if (HALLIDAY_API_KEY === '_your_api_key_here_') {
    alert('HALLIDAY_API_KEY is missing!');
  }

  // USDC on Base
  const tokens = ['base:0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'];

  const { HallidayPayments } = hallidayPayments;
  const $ = (id) => document.querySelector(id);
  const getEthereum = () => window.ethereum || window.phantom?.ethereum;

  // Constructing the instance warms the widget in the background, so the
  // first `openDeposit` is instant.
  const halliday = new HallidayPayments({
    apiKey: HALLIDAY_API_KEY,
    deposit: { outputs: tokens },
    withdrawal: { inputs: tokens },
  });

  halliday.on('status', (s) => console.log('Halliday status:', s.type));
  halliday.on('error', (e) => console.error(`Halliday error (${e.source}):`, e.message));
  halliday.on('close', () => console.log('Halliday widget closed'));

  $('#deposit').addEventListener('click', halliday.openDeposit);
  $('#withdraw').addEventListener('click', halliday.openWithdrawal);
  $('#activity').addEventListener('click', halliday.openActivity);

  const connect = (address) => {
    const owner = connectSigner(() =>
      new ethers.BrowserProvider(getEthereum()).getSigner(address));

    halliday.updateConfig({
      owner,
      deposit: { funders: [owner], destinationAddress: address },
      withdrawal: { funder: owner },
      // withdrawal.destinationAddress can be set here too, or by the user
    });

    $('#connect').textContent = 'Connected';
    for (const id of ['#deposit', '#withdraw', '#activity']) {
      $(id).disabled = false;
    }
  };

  // Reconnect a wallet the user already approved for this page
  const [existing] = await getEthereum().request({ method: 'eth_accounts' });
  if (existing) connect(existing);

  $('#connect').addEventListener('click', async () => {
    const [address] = await getEthereum().request({ method: 'eth_requestAccounts' });
    connect(address);
  });

  await halliday.ready();
  console.log('Halliday widget is ready');
});
