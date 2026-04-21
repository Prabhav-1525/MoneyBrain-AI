// pages/stock-market.jsx  –  Dedicated stock market page
import dynamic from 'next/dynamic';
import Head    from 'next/head';
const MarketOverview = dynamic(()=>import('../components/MarketOverview'), { ssr:false });

export default function StockMarketPage() {
  return (
    <>
      <Head><title>Stock Market – MoneyBrain AI</title></Head>
      <MarketOverview standalone/>
    </>
  );
}
