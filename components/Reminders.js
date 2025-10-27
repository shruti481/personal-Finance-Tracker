
import React, { useEffect, useState } from "react";
import { Button, Input, DatePicker, List, Modal } from "antd";
import moment from "moment";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase";
import { collection, addDoc, query, where, getDocs, orderBy } from "firebase/firestore";

function Reminders() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [user] = useAuthState(auth);

  useEffect(() => {
    // load reminders from firestore for this user (best-effort)
    async function load() {
      try {
        if (!user) return;
        const q = query(collection(db, "reminders"), where("uid", "==", user.uid), orderBy("time"));
        const snap = await getDocs(q);
        const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setReminders(items);
      } catch (e) {
        console.log("Could not load reminders", e);
      }
    }
    load();
    const interval = setInterval(checkDue, 30 * 1000); // check every 30s
    return () => clearInterval(interval);
  }, [user]);

  const addReminder = async () => {
    if (!title || !date) {
      Modal.warning({ title: "Please provide title & date/time" });
      return;
    }
    try {
      const time = date.valueOf();
      const docRef = await addDoc(collection(db, "reminders"), {
        uid: user ? user.uid : "public",
        title,
        time,
      });
      setReminders(prev => [...prev, { id: docRef.id, uid: user ? user.uid : "public", title, time }]);
      setTitle(""); setDate(null);
    } catch (e) {
      console.log("add reminder error", e);
    }
  };

  const checkDue = () => {
    const now = Date.now();
    reminders.forEach(r => {
      if (!r.notified && r.time <= now) {
        // show notification
        if (window.Notification && Notification.permission === "granted") {
          new Notification("Reminder: " + r.title, { body: moment(r.time).format("lll") });
        } else {
          // fallback: alert small modal
          Modal.info({ title: "Reminder", content: r.title });
        }
        r.notified = true;
      }
    });
    setReminders([...reminders]);
  };

  const requestPermission = async () => {
    if (!("Notification" in window)) {
      Modal.warning({ title: "Notifications not supported" });
      return;
    }
    await Notification.requestPermission();
    Modal.info({ title: "Permission", content: "Notification permission: " + Notification.permission });
  };

  return (
    <div className="card reminders-card">
      <h3>Reminders</h3>
      <div style={{display:"flex", gap:8, alignItems:"center"}}>
        <Input value={title} placeholder="Reminder title" onChange={(e)=>setTitle(e.target.value)} />
        <DatePicker showTime value={date} onChange={(val)=>setDate(val)} />
        <Button onClick={addReminder}>Add</Button>
        <Button type="default" onClick={requestPermission}>Enable Notifications</Button>
      </div>
      <List
        style={{marginTop:10}}
        bordered
        dataSource={reminders.sort((a,b)=>a.time-b.time)}
        renderItem={item => (
          <List.Item>
            <div style={{flex:1}}>
              <strong>{item.title}</strong>
              <div style={{fontSize:12,color:"#666"}}>{moment(item.time).format("lll")}</div>
            </div>
          </List.Item>
        )}
      />
    </div>
  );
}

export default Reminders;
