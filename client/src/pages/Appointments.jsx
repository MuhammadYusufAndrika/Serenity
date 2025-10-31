import React, { useEffect, useState } from "react";
import Empty from "../components/Empty";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import fetchData from "../helper/apiCall";
import { setLoading } from "../redux/reducers/rootSlice";
import Loading from "../components/Loading";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import jwt_decode from "jwt-decode";
import axios from "axios";
import toast from "react-hot-toast";
import "../styles/user.css";
import LiveChat from "../components/LiveChat";

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.root);
  const { userId, isDoctor } = jwt_decode(localStorage.getItem("token"));

  const getAllAppoint = async (e) => {
    try {
      dispatch(setLoading(true));
      const temp = await fetchData(`/appointment/getallappointments?search=${userId}`);
      setAppointments(temp);
      dispatch(setLoading(false));
    } catch (error) {}
  };

  useEffect(() => {
    getAllAppoint();
  }, []);

  const complete = async (ele) => {
    try {
      await toast.promise(
        axios.put(
          "/appointment/completed",
          {
            appointid: ele?._id,
            doctorId: ele?.doctorId?._id,
            doctorname: `${ele?.userId?.firstname} ${ele?.userId?.lastname}`,
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        ),
        {
          success: "Appointment booked successfully",
          error: "Unable to book appointment",
          loading: "Booking appointment...",
        }
      );

      getAllAppoint();
    } catch (error) {
      return error;
    }
  };

  const openChat = (appointment) => {
    if (isDoctor) {
      // For counselors, navigate to dashboard chat
      navigate("/dashboard/chat");
    } else {
      // For patients, scroll to bottom and trigger LiveChat
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth",
      });

      // Add a small delay then trigger LiveChat open
      setTimeout(() => {
        const liveChatButton = document.querySelector(".livechat-toggle");
        if (liveChatButton && !liveChatButton.classList.contains("open")) {
          liveChatButton.click();
        }
      }, 1000);

      toast.success("LiveChat dibuka! Pilih appointment untuk mulai chat.");
    }
  };

  return (
    <>
      <Navbar />
      {loading ? (
        <Loading />
      ) : (
        <section className="container notif-section">
          <h2 className="page-heading">Your Appointments</h2>

          {appointments.length > 0 ? (
            <div className="appointments">
              <table>
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Konselor</th>
                    <th>Client</th>
                    <th>Appointment Date</th>
                    <th>Appointment Time</th>
                    <th>Booking Date</th>
                    <th>Booking Time</th>
                    <th>Status</th>
                    {userId === appointments[0].doctorId?._id ? <th>Action</th> : <></>}
                    <th>Chat</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments?.map((ele, i) => {
                    return (
                      <tr key={ele?._id}>
                        <td>{i + 1}</td>
                        <td>{ele?.doctorId?.firstname + " " + ele?.doctorId?.lastname}</td>
                        <td>{ele?.userId?.firstname + " " + ele?.userId?.lastname}</td>
                        <td>{ele?.date}</td>
                        <td>{ele?.time}</td>
                        <td>{ele?.createdAt.split("T")[0]}</td>
                        <td>{ele?.updatedAt.split("T")[1].split(".")[0]}</td>
                        <td>{ele?.status}</td>
                        {userId === ele?.doctorId?._id ? (
                          <td>
                            <button className={`btn user-btn accept-btn ${ele?.status === "Completed" ? "disable-btn" : ""}`} disabled={ele?.status === "Completed"} onClick={() => complete(ele)}>
                              Complete
                            </button>
                          </td>
                        ) : (
                          <></>
                        )}
                        <td>
                          {ele?.status === "Completed" || ele?.status === "Pending" ? (
                            <button className="btn user-btn" onClick={() => openChat(ele)} style={{ backgroundColor: "#10b981", color: "white" }}>
                              💬 Chat
                            </button>
                          ) : (
                            <span style={{ color: "#6b7280", fontSize: "0.75rem" }}>Chat tersedia setelah appointment dikonfirmasi</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty />
          )}
        </section>
      )}
      <LiveChat />
      <Footer />
    </>
  );
};
export default Appointments;
