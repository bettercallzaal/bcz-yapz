const labels = new Map(Object.entries({
  'ai-music': 'AI music',
  'ai-agents': 'AI agents',
  'music-nfts': 'Music NFTs',
  'nft-art': 'NFT art',
  'pizza-dao': 'PizzaDAO',
  'base-chain': 'Base',
  'p2e-inferno': 'P2E Inferno',
  'zao-respect': 'ZAO Respect',
  'zabal-token': 'The ZABAL token',
  nfts: 'NFTs',
  ipfs: 'IPFS',
  poidh: 'POIDH',
  wavewarz: 'WaveWarZ',
  web3: 'Web3',
}))

export function topicLabel(slug: string) {
  return labels.get(slug) ?? slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())
}
