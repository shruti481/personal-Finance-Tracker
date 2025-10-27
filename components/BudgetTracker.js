
import React, { useEffect, useState } from "react";
import { Progress, Button, Input, Modal } from "antd";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase";

function BudgetTracker({ totalExpenses }) {
  const [budget, setBudget] = useState(0);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [user] = useAuthState(auth);

  useEffect(() => {
    // load budget from localStorage per user
    try {
      const key = user ? `budget_${user.uid}` : "budget_public";
      const saved = localStorage.getItem(key);
      if (saved) setBudget(Number(saved));
    } catch (e) {}
  }, [user]);

  const saveBudget = () => {
    const key = user ? `budget_${user.uid}` : "budget_public";
    localStorage.setItem(key, String(budget));
    setIsModalVisible(false);
  };

  const percent = budget > 0 ? Math.min(100, Math.round((totalExpenses / budget) * 100)) : 0;
  const status = percent < 80 ? "active" : percent < 100 ? "exception" : "exception";

  return (
    <div className="card budget-card">
      <h3>Monthly Budget</h3>
      <p>Budget: ₹{budget || 0}</p>
      <p>Spent this month: ₹{totalExpenses}</p>
      <p>Remaining: ₹{budget ? Math.max(0, budget - totalExpenses) : "—"}</p>
      <Progress percent={percent} status={status} />
      <div style={{marginTop:10}}>
        <Button onClick={() => setIsModalVisible(true)}>Set / Update Budget</Button>
      </div>
      <Modal title="Set Monthly Budget" visible={isModalVisible} onOk={saveBudget} onCancel={() => setIsModalVisible(false)}>
        <Input type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} prefix="₹" />
      </Modal>
    </div>
  );
}

export default BudgetTracker;
