import React, { useState } from "react";
import "../styles/bookappointment.css";
import axios from "axios";
import toast from "react-hot-toast";

const BookAppointment = ({ setModalOpen, ele }) => {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);

  const bookAppointment = async (e) => {
    e.preventDefault();

    if (!date || !time) {
      toast.error("Please select both date and time");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        "/appointment/bookappointment",
        {
          doctorId: ele?.userId?._id,
          date: date,
          time: time,
          doctorname: `${ele?.userId?.firstname} ${ele?.userId?.lastname}`,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      toast.success("Appointment booked successfully");
      setModalOpen(false);
    } catch (error) {
      toast.error("Unable to book appointment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="booking-overlay" onClick={() => setModalOpen(false)}></div>
      <div className="booking-form">
        <button onClick={() => setModalOpen(false)} className="close-btn">
          ×
        </button>

        <h2>Book Appointment</h2>

        <div className="doctor-info">
          <h3>
            {ele?.userId?.firstname} {ele?.userId?.lastname}
          </h3>
          <p>{ele?.specialization}</p>
          <p>{ele?.experience} years experience</p>
          <p>₹{ele?.fees} consultation fee</p>
        </div>

        <form onSubmit={bookAppointment}>
          <label>Select Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

          <label>Select Time</label>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />

          <button type="submit" disabled={loading}>
            {loading ? "Booking..." : "Book Appointment"}
          </button>
        </form>
      </div>
    </>
  );
};

export default BookAppointment;
