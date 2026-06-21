import jsPDF from "jspdf";
import { useEffect, useState } from "react";
import "./App.css";

import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/slots")
      .then((res) => res.json())
      .then((data) => setSlots(data))
      .catch((err) => console.error(err));

    fetch("http://localhost:5000/api/bookings")
      .then((res) => res.json())
      .then((data) => setBookings(data))
      .catch((err) => console.error(err));
  }, []);

  const totalSlots = slots.length;

  const availableSlots = slots.filter(
    (slot) => slot.status === "Available"
  ).length;

  const occupiedSlots = slots.filter(
    (slot) => slot.status === "Occupied"
  ).length;

  const totalRevenue = bookings.reduce(
    (sum, booking) => sum + (booking.fee || 0),
    0
  );

  const pieData = {
    labels: ["Available", "Occupied"],
    datasets: [
      {
        data: [availableSlots, occupiedSlots],
        backgroundColor: ["#4CAF50", "#F44336"],
        borderWidth: 1,
      },
    ],
  };

  const downloadReceipt = (booking) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Smart Parking Receipt", 20, 20);

    doc.setFontSize(12);
    doc.text(`Vehicle Number: ${booking.vehicleNumber}`, 20, 40);
    doc.text(`Slot Number: ${booking.slotNumber}`, 20, 50);
    doc.text(`Entry Time: ${booking.entryTime}`, 20, 60);
    doc.text(`Exit Time: ${booking.exitTime}`, 20, 70);
    doc.text(`Fee: ₹${booking.fee}`, 20, 80);

    doc.save(`Receipt_${booking.vehicleNumber}.pdf`);
  };

  return (
    <div className="container">
      <h1>🚗 Smart Parking Management</h1>

      <div className="stats">
        <div className="stat-card">
          <h2>{totalSlots}</h2>
          <p>Total Slots</p>
        </div>

        <div className="stat-card">
          <h2>{availableSlots}</h2>
          <p>Available</p>
        </div>

        <div className="stat-card">
          <h2>{occupiedSlots}</h2>
          <p>Occupied</p>
        </div>

        <div className="stat-card">
          <h2>₹{totalRevenue}</h2>
          <p>Total Revenue</p>
        </div>
      </div>

      <div
        style={{
          width: "400px",
          margin: "30px auto",
          background: "white",
          padding: "20px",
          borderRadius: "15px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        }}
      >
        <h2 style={{ textAlign: "center" }}>
          Parking Occupancy Chart
        </h2>

        <Pie data={pieData} />
      </div>

      <div className="grid">
        {slots.map((slot) => (
          <div
            key={slot.id}
            className={
              slot.status === "Available"
                ? "card available"
                : "card occupied"
            }
          >
            <h2>{slot.slotNumber}</h2>
            <p>{slot.status}</p>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: "40px" }}>
        Booking History
      </h2>

      <table className="booking-table">
        <thead>
          <tr>
            <th>Vehicle Number</th>
            <th>Slot</th>
            <th>Entry Time</th>
            <th>Exit Time</th>
            <th>Fee</th>
            <th>Receipt</th>
          </tr>
        </thead>

        <tbody>
          {bookings.length === 0 ? (
            <tr>
              <td colSpan="6">No Bookings Found</td>
            </tr>
          ) : (
            bookings.map((booking, index) => (
              <tr key={index}>
                <td>{booking.vehicleNumber}</td>
                <td>{booking.slotNumber}</td>
                <td>{booking.entryTime}</td>
                <td>{booking.exitTime}</td>
                <td>₹{booking.fee}</td>
                <td>
                  <button
                    className="receipt-btn"
                    onClick={() => downloadReceipt(booking)}
                  >
                    Download PDF
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;