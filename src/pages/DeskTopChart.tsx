import { CoinChart } from "@/components/coin-chart";
import React from "react";
import TradingChart from "./MainChart";
import Converter from "@/components/converter";
import { useUserContext } from "@/context/AuthProvider";
import AnimatedLogo from "@/components/Logo";

const DeskTopChart = () => {
  const { trading } = useUserContext();
  return (
    <div className="flex max-lg:flex-col flex-1 gap-6 py-6 w-full max-w-7xl mx-auto">
      {/* Converter widget */}
      <div className="lg:order-1 lg:w-90 shrink-0">
        <Converter />
      </div>
      {/* Chart and table */}
      <div className="flex-1 flex flex-col bg-slate-950 p-4 h-[730px] rounded-lg gap-6 min-w-0">
    
        {trading ? <AnimatedLogo /> : <TradingChart />}
      </div>
    </div>
  );
};

export default DeskTopChart;
