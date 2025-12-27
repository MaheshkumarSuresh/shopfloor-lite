import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { useEffect, useState } from "react";

export function useNetwork() {
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const evaluateState = (state: NetInfoState) => {
    const online =
      state.isConnected === true &&
      state.isInternetReachable !== false; // handles null safely

    console.log("NETINFO STATE:", {
      isConnected: state.isConnected,
      isInternetReachable: state.isInternetReachable,
      evaluatedOnline: online,
    });

    setIsOnline(online);
  };

  useEffect(() => {
    // 🔹 Initial fetch
    NetInfo.fetch().then(evaluateState);

    // 🔹 Listener
    const unsubscribe = NetInfo.addEventListener(evaluateState);

    return () => unsubscribe();
  }, []);

  return { isOnline };
}
