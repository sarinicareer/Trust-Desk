
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { createTicket } from "../api/tickets";

import "./CreateTicket.css";

function CreateTicket() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    subject: "",
    body: "",
    channel: "email",
    order_id: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // Customer login response should contain the customer ID.
    const customerId = user?.customer_id || user?.id;

    if (!customerId) {
      setError("Customer ID is missing. Please log in again.");
      return;
    }

    const payload = {
      customer_id: customerId,
      subject: formData.subject.trim(),
      body: formData.body.trim(),
      channel: formData.channel,
      order_id: formData.order_id.trim() || null,
    };

    try {
      setLoading(true);

      const response = await createTicket(payload);

      setSuccess("Your ticket has been created successfully!");

      console.log("Created ticket:", response);

      setTimeout(() => {
        navigate("/dashboard");
      }, 1200);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to create your ticket. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-ticket-page">
      <div className="create-ticket-heading">
        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <h1>Create Support Ticket</h1>
        <p>Tell us about the issue you're experiencing.</p>
      </div>

      <div className="create-ticket-card">
        <form onSubmit={handleSubmit}>
          <div className="ticket-form-field">
            <label htmlFor="subject">Subject</label>

            <input
              id="subject"
              name="subject"
              type="text"
              placeholder="Briefly describe your issue"
              value={formData.subject}
              onChange={handleChange}
              minLength={3}
              maxLength={500}
              required
            />
          </div>

          <div className="ticket-form-field">
            <label htmlFor="body">Description</label>

            <textarea
              id="body"
              name="body"
              rows={6}
              placeholder="Explain your issue in detail..."
              value={formData.body}
              onChange={handleChange}
              required
            />
          </div>

          <div className="ticket-form-row">
            <div className="ticket-form-field">
              <label htmlFor="channel">Channel</label>

              <select
                id="channel"
                name="channel"
                value={formData.channel}
                onChange={handleChange}
                required
              >
                <option value="email">Email</option>
                <option value="chat">Chat</option>
              </select>
            </div>

            <div className="ticket-form-field">
              <label htmlFor="order_id">
                Order ID <span>(Optional)</span>
              </label>

              <input
                id="order_id"
                name="order_id"
                type="text"
                placeholder="Enter your order ID"
                value={formData.order_id}
                onChange={handleChange}
              />
            </div>
          </div>

          {error && (
            <div className="ticket-form-error">
              {error}
            </div>
          )}

          {success && (
            <div className="ticket-form-success">
              {success}
            </div>
          )}

          <div className="ticket-form-actions">
            <Link to="/dashboard" className="cancel-ticket-button">
              Cancel
            </Link>

            <button
              type="submit"
              className="submit-ticket-button"
              disabled={loading}
            >
              <Send size={16} />
              {loading ? "Submitting..." : "Submit Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTicket;
