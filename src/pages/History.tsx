import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Currency, Loader2, Plus } from "lucide-react";
import {
  useCurrentUser,
  useGetLastHistory,
  useLastNotification,
  useUserHistory,
  useUserNotifications,
  useUserTransactions,
} from "@/lib/query/api";
import { useUserContext } from "@/context/AuthProvider";
import { toast } from "sonner";
import { getHistoryById, getUserNofication } from "@/lib/appwrite/api";

interface Position {
  id: string;
  pair: string;
  type: "buy" | "sell";
  volume: number;
  openPrice: number;
  currentPrice: number;
  profit: number;
}

interface Transaction {
  id: string;
  amount: number;
  status: "completed" | "pending" | "failed";
  transaction_type: "deposit" | "withdrawal";
  date: string;
  method?: string;
  reference?: string;
}

const mockPositions: Position[] = [
  {
    id: "1",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.96823,
    currentPrice: 0.96891,
    profit: 34000.0,
  },
  {
    id: "2",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.96823,
    currentPrice: 0.96891,
    profit: 34000.0,
  },
  {
    id: "3",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.96823,
    currentPrice: 0.96891,
    profit: 34000.0,
  },
  {
    id: "4",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.96823,
    currentPrice: 0.96891,
    profit: 34000.0,
  },
  {
    id: "5",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.9682,
    currentPrice: 0.96891,
    profit: 35500.0,
  },
  {
    id: "6",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.96824,
    currentPrice: 0.96891,
    profit: 33500.0,
  },
  {
    id: "7",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.96823,
    currentPrice: 0.96891,
    profit: 34000.0,
  },
  {
    id: "8",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.96825,
    currentPrice: 0.96891,
    profit: 33500.0,
  },
  {
    id: "9",
    pair: "EURUSD",
    type: "buy",
    volume: 500.0,
    openPrice: 0.96832,
    currentPrice: 0.96891,
    profit: 29500.0,
  },
];

const mockDeposits: Transaction[] = [
  {
    id: "d1",
    amount: 10000.0,
    status: "completed",
    transaction_type: "deposit",
    date: "2024-01-15",
    method: "Bank Transfer",
    reference: "DEP001234",
  },
  {
    id: "d2",
    amount: 5000.0,
    status: "completed",
    transaction_type: "deposit",
    date: "2024-01-10",
    method: "Credit Card",
    reference: "DEP001235",
  },
  {
    id: "d3",
    amount: 15000.0,
    status: "pending",
    transaction_type: "deposit",
    date: "2024-01-20",
    method: "Wire Transfer",
    reference: "DEP001236",
  },
  {
    id: "d4",
    amount: 2500.0,
    status: "completed",
    transaction_type: "deposit",
    date: "2024-01-08",
    method: "Bank Transfer",
    reference: "DEP001237",
  },
  {
    id: "d5",
    amount: 7500.0,
    status: "failed",
    transaction_type: "deposit",
    date: "2024-01-12",
    method: "Credit Card",
    reference: "DEP001238",
  },
];

const mockWithdrawals: Transaction[] = [
  {
    id: "w1",
    amount: 3000.0,
    status: "completed",
    transaction_type: "withdrawal",
    date: "2024-01-18",
    method: "Bank Transfer",
    reference: "WTH001234",
  },
  {
    id: "w2",
    amount: 1500.0,
    status: "pending",
    transaction_type: "withdrawal",
    date: "2024-01-22",
    method: "Wire Transfer",
    reference: "WTH001235",
  },
  {
    id: "w3",
    amount: 5000.0,
    status: "completed",
    transaction_type: "withdrawal",
    date: "2024-01-14",
    method: "Bank Transfer",
    reference: "WTH001236",
  },
  {
    id: "w4",
    amount: 2000.0,
    status: "failed",
    transaction_type: "withdrawal",
    date: "2024-01-16",
    method: "Wire Transfer",
    reference: "WTH001237",
  },
  {
    id: "w5",
    amount: 4500.0,
    status: "completed",
    transaction_type: "withdrawal",
    date: "2024-01-11",
    method: "Bank Transfer",
    reference: "WTH001238",
  },
];

const accountData = {
  balance: 5000000.0,
  equity: 5322500.0,
  margin: 4841325.0,
  freeMargin: 481175.0,
  marginLevel: 109.94,
};

const History = () => {
  const [activeTab, setActiveTab] = useState("positions");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-400";
      case "pending":
        return "text-yellow-400";
      case "failed":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case "completed":
        return `${baseClasses} bg-green-900 text-green-400`;
      case "pending":
        return `${baseClasses} bg-yellow-900 text-yellow-400`;
      case "failed":
        return `${baseClasses} bg-red-900 text-red-400`;
      default:
        return `${baseClasses} bg-gray-900 text-gray-400`;
    }
  };
  const [notifications, setNotifications] = useState([]);
  const [lastHistory, setLastHistory] = useState([]);
  const [isLoading, setIsLoading] = useState();
  const { user } = useUserContext();
  const { data: transactions_history, isPending } = useUserHistory(
    user?.user_id
  );

  const { data } = useCurrentUser();

  // const {data:notifications, isPending} = useUserNotifications(data?.user_id)

  const fetch = async () => {
    try {
      const not = await getUserNofication(user?.user_id);
      setNotifications(not);

      const history_id = await getHistoryById(user?.user_id);
      if (!history_id) return null;
      setLastHistory(history_id);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  //const lastHistoryProfit = transactions_history[transactions_history?.length - 1]?.profit
  const deposits = notifications?.filter((data) => data?.type === "deposit");
  const withdrawals = notifications?.filter(
    (data) => data?.type === "withdraw"
  );
  console.log(
    "THESE ARE THE NOTIFICATIONS",
    notifications,
    deposits,
    withdrawals
  );
  //   const last_index= transactions_history?.length - 1
  // last_profit = transactions_history[last_index]?.profit
  function formatDate(isoString) {
    const date = new Date(isoString);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based
    const day = String(date.getDate()).padStart(2, "0");

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}  ${hours}:${minutes}`;
  }

  return (
    <div className="min-h-screen text-wrap text-start">
      {/* Account Summary */}
      <div className="text-white px-4 py-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-300">Total Balance:</span>
            <span className="text-white font-medium">
              ${data?.available_balance}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-300">Last Trade Profit:</span>
            <span className="text-white font-medium">
              $ {lastHistory?.profit || 0}{" "}
            </span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="text-white px-4 py-2">
        <div className="flex bg-slate-800 rounded-lg p-1">
          <button
            onClick={() => setActiveTab("positions")}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "positions"
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:text-white"
            }`}
          >
            Positions
          </button>
          <button
            onClick={() => setActiveTab("deposits")}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "deposits"
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:text-white"
            }`}
          >
            Deposits
          </button>
          <button
            onClick={() => setActiveTab("withdrawals")}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "withdrawals"
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:text-white"
            }`}
          >
            Withdrawals
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {isLoading || isPending ? (
        <div className="w-full flex items-center justify-center">
          <Loader2 className="animate-spin w-6 h-6 text-white" />
        </div>
      ) : (
        <div className="text-white px-4 py-4">
          {activeTab === "positions" && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Positions</h2>
              <div className="space-y-2">
                {transactions_history?.map((position) => (
                  <div
                    key={position?.$id}
                    className="bg-slate-800 border border-slate-700 rounded p-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {position?.currency}
                          </span>
                          <span
                            className={`text-xs ${position?.type === "buy" ? "text-green-500" : "text-red-500"}`}
                          >
                            {position.type} {/*position.volume.toFixed(2)*/}
                          </span>
                        </div>
                        <div className="text-gray-400 text-sm mt-1">
                          {position.open_price} → {position.close_price}
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-bold text-lg ${position?.type === "buy" ? "text-green-500" : "text-red-500"}`}
                        >
                          {position?.amount?.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </div>
                        <div
                          className={`font-bold text-sm ${position?.type === "buy" ? "text-green-500" : "text-red-500"}`}
                        >
                          {position?.profit?.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </div>
                        <div className="text-[10px] ">
                          {formatDate(position?.$createdAt)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "deposits" && (
            <div>
              <h2 className="text-lg font-semibold  mb-4">Deposits</h2>
              <div className="space-y-2">
                {deposits?.map((deposit) => (
                  <div
                    key={deposit.id}
                    className="bg-slate-800 text-wrap border border-slate-700 rounded p-3"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-green-400">
                            +$
                            {deposit.amount.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          <span className={getStatusBadge(deposit.status)}>
                            {deposit.status}
                          </span>
                        </div>
                        <div className="text-gray-400 text-sm">
                          <div>{deposit.method}</div>
                          <div className="flex flex-col text-wrap truncate justify-between mt-1 ">
                            <span className=" ">Address : </span>
                            <span  style={{
                                overflowWrap: "break-word", // or wordWrap: "break-word" (legacy)
                                wordBreak: "break-word", // ensures long words break
                                whiteSpace: "normal", // allows wrapping
                              }}>
                              {deposit?.withdrawal_wallet}
                            </span>
                          </div>
                          <div className="flex-1 mt-2 text-sm text-start">
                            <span>{formatDate(deposit?.$createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "withdrawals" && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Withdrawals</h2>
              <div className="space-y-2">
                {withdrawals?.map((withdrawal) => (
                  <div
                    key={withdrawal.id}
                    className="bg-slate-800 border text-write border-slate-700 rounded p-3"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-red-400">
                            -$
                            {withdrawal.amount.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          <span className={getStatusBadge(withdrawal?.status)}>
                            {withdrawal?.status}
                          </span>
                        </div>
                        <div className="text-gray-400 text-sm overflow-hidden">
                          <div className="flex flex-col justify-between mt-1">
                            <span className=" ">Address : </span>
                            <p
                              style={{
                                overflowWrap: "break-word", // or wordWrap: "break-word" (legacy)
                                wordBreak: "break-word", // ensures long words break
                                whiteSpace: "normal", // allows wrapping
                              }}
                            >
                              {withdrawal?.withdrawal_wallet}
                            </p>
                          </div>
                          <div className="flex-1 text-sm mt-1 text-start">
                            <span>{formatDate(withdrawal?.$createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default History;
