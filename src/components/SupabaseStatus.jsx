import React, { useEffect, useState } from "react";
import { checkSupabaseConnection } from "../supabaseClient";

function SupabaseStatus() {
  const [status, setStatus] = useState("Checking Supabase connection...");

  useEffect(() => {
    checkSupabaseConnection().then((result) => {
      if (result.success) {
        setStatus("✅ Supabase Connected");
      } else {
        setStatus("❌ Supabase Not Connected: " + result.error);
      }
    });
  }, []);

  return (
    <div style={{ fontSize: "1rem", color: status.startsWith("✅") ? "#38A169" : "#E53E3E", margin: "1rem 0", textAlign: "center" }}>
      {status}
    </div>
  );
}

export default SupabaseStatus;
