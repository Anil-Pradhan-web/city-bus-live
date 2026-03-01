import { useState } from 'react';
import './Contact.css';
import api from '../config/api';

function Contact() {
    const [activeTab, setActiveTab] = useState('contact');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    // Contact Form State
    const [contactForm, setContactForm] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });

    // Feedback Form State
    const [feedbackForm, setFeedbackForm] = useState({
        name: '',
        email: '',
        phone: '',
        feedback_type: 'general',
        subject: '',
        message: '',
        bus_number: '',
        route_number: ''
    });

    const handleContactChange = (e) => {
        setContactForm({
            ...contactForm,
            [e.target.name]: e.target.value
        });
    };

    const handleFeedbackChange = (e) => {
        setFeedbackForm({
            ...feedbackForm,
            [e.target.name]: e.target.value
        });
    };

    const handleContactSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            const response = await api.post('/contact/', contactForm);
            console.log('✅ Contact message sent:', response.data);
            setSuccess(true);
            setContactForm({
                name: '',
                email: '',
                phone: '',
                subject: '',
                message: ''
            });

            setTimeout(() => setSuccess(false), 5000);
        } catch (err) {
            console.error('❌ Error sending contact message:', err);
            setError(err.response?.data?.message || 'Failed to send message. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            const response = await api.post('/feedback/', feedbackForm);
            console.log('✅ Feedback sent:', response.data);
            setSuccess(true);
            setFeedbackForm({
                name: '',
                email: '',
                phone: '',
                feedback_type: 'general',
                subject: '',
                message: '',
                bus_number: '',
                route_number: ''
            });

            setTimeout(() => setSuccess(false), 5000);
        } catch (err) {
            console.error('❌ Error sending feedback:', err);
            setError(err.response?.data?.message || 'Failed to send feedback. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="contact-page">
            <div className="contact-container">

                {/* Page Header */}
                <div className="page-header">
                    <h1>📞 Contact Us</h1>
                    <p>We'd love to hear from you! Get in touch with us.</p>
                </div>

                {/* Tab Controls */}
                <div className="tabs-header">
                    <div
                        className={`tab-item ${activeTab === 'contact' ? 'active' : ''}`}
                        onClick={() => setActiveTab('contact')}
                    >
                        <span className="tab-icon">✉️</span> Contact Form
                    </div>
                    <div
                        className={`tab-item ${activeTab === 'feedback' ? 'active' : ''}`}
                        onClick={() => setActiveTab('feedback')}
                    >
                        <span className="tab-icon">💬</span> Feedback
                    </div>
                    <div
                        className={`tab-item ${activeTab === 'info' ? 'active' : ''}`}
                        onClick={() => setActiveTab('info')}
                    >
                        <span className="tab-icon">ℹ️</span> Information
                    </div>
                </div>

                {/* Success/Error Messages */}
                {success && (
                    <div className="alert alert-success">
                        ✅ Thank you! Your message has been sent successfully.
                    </div>
                )}
                {error && (
                    <div className="alert alert-error">
                        ❌ {error}
                    </div>
                )}

                {/* Contact Form Tab */}
                {activeTab === 'contact' && (
                    <div className="tab-content fade-in">
                        <div className="form-section">
                            <h2>Send us a Message</h2>
                            <p className="form-description">
                                Have a question or need assistance? Fill out the form below and we'll get back to you as soon as possible.
                            </p>

                            <form onSubmit={handleContactSubmit} className="contact-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="contact-name">Name *</label>
                                        <input
                                            type="text"
                                            id="contact-name"
                                            name="name"
                                            value={contactForm.name}
                                            onChange={handleContactChange}
                                            required
                                            placeholder="Your full name"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="contact-email">Email *</label>
                                        <input
                                            type="email"
                                            id="contact-email"
                                            name="email"
                                            value={contactForm.email}
                                            onChange={handleContactChange}
                                            required
                                            placeholder="your.email@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="contact-phone">Phone</label>
                                        <input
                                            type="tel"
                                            id="contact-phone"
                                            name="phone"
                                            value={contactForm.phone}
                                            onChange={handleContactChange}
                                            placeholder="+91 XXXXX XXXXX"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="contact-subject">Subject *</label>
                                        <input
                                            type="text"
                                            id="contact-subject"
                                            name="subject"
                                            value={contactForm.subject}
                                            onChange={handleContactChange}
                                            required
                                            placeholder="Brief subject of your message"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="contact-message">Message *</label>
                                    <textarea
                                        id="contact-message"
                                        name="message"
                                        value={contactForm.message}
                                        onChange={handleContactChange}
                                        required
                                        rows="6"
                                        placeholder="Tell us more about your inquiry..."
                                    ></textarea>
                                </div>

                                <button type="submit" className="submit-btn" disabled={loading}>
                                    {loading ? '⏳ Sending...' : '📤 Send Message'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Feedback Form Tab */}
                {activeTab === 'feedback' && (
                    <div className="tab-content fade-in">
                        <div className="form-section">
                            <h2>Share Your Feedback</h2>
                            <p className="form-description">
                                Your feedback helps us improve our services. Let us know about your experience!
                            </p>

                            <form onSubmit={handleFeedbackSubmit} className="contact-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="feedback-name">Name *</label>
                                        <input
                                            type="text"
                                            id="feedback-name"
                                            name="name"
                                            value={feedbackForm.name}
                                            onChange={handleFeedbackChange}
                                            required
                                            placeholder="Your full name"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="feedback-email">Email *</label>
                                        <input
                                            type="email"
                                            id="feedback-email"
                                            name="email"
                                            value={feedbackForm.email}
                                            onChange={handleFeedbackChange}
                                            required
                                            placeholder="your.email@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="feedback-phone">Phone</label>
                                        <input
                                            type="tel"
                                            id="feedback-phone"
                                            name="phone"
                                            value={feedbackForm.phone}
                                            onChange={handleFeedbackChange}
                                            placeholder="+91 XXXXX XXXXX"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="feedback-type">Feedback Type *</label>
                                        <select
                                            id="feedback-type"
                                            name="feedback_type"
                                            value={feedbackForm.feedback_type}
                                            onChange={handleFeedbackChange}
                                            required
                                        >
                                            <option value="general">General Inquiry</option>
                                            <option value="complaint">Complaint</option>
                                            <option value="suggestion">Suggestion</option>
                                            <option value="appreciation">Appreciation</option>
                                            <option value="technical">Technical Issue</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="feedback-bus">Bus Number (Optional)</label>
                                        <input
                                            type="text"
                                            id="feedback-bus"
                                            name="bus_number"
                                            value={feedbackForm.bus_number}
                                            onChange={handleFeedbackChange}
                                            placeholder="e.g., 300, 301, 100"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="feedback-route">Route Number (Optional)</label>
                                        <input
                                            type="text"
                                            id="feedback-route"
                                            name="route_number"
                                            value={feedbackForm.route_number}
                                            onChange={handleFeedbackChange}
                                            placeholder="e.g., 300, 301"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="feedback-subject">Subject *</label>
                                    <input
                                        type="text"
                                        id="feedback-subject"
                                        name="subject"
                                        value={feedbackForm.subject}
                                        onChange={handleFeedbackChange}
                                        required
                                        placeholder="Brief subject of your feedback"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="feedback-message">Your Feedback *</label>
                                    <textarea
                                        id="feedback-message"
                                        name="message"
                                        value={feedbackForm.message}
                                        onChange={handleFeedbackChange}
                                        required
                                        rows="6"
                                        placeholder="Share your thoughts, suggestions, or concerns..."
                                    ></textarea>
                                </div>

                                <button type="submit" className="submit-btn" disabled={loading}>
                                    {loading ? '⏳ Submitting...' : '💬 Submit Feedback'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Information Tab */}
                {activeTab === 'info' && (
                    <div className="tab-content fade-in">
                        <div className="info-section">
                            <div className="info-grid">
                                <div className="info-card">
                                    <div className="info-icon">📍</div>
                                    <h3>Address</h3>
                                    <p>City Bus Transport Office</p>
                                    <p>Berhampur, Odisha, India</p>
                                </div>

                                <div className="info-card">
                                    <div className="info-icon">📞</div>
                                    <h3>Phone</h3>
                                    <p>+91 XXXXX XXXXX</p>
                                    <p>Mon-Sat: 9:00 AM - 6:00 PM</p>
                                </div>

                                <div className="info-card">
                                    <div className="info-icon">✉️</div>
                                    <h3>Email</h3>
                                    <p>support@citybus.com</p>
                                    <p>info@citybus.com</p>
                                </div>

                                <div className="info-card">
                                    <div className="info-icon">🕐</div>
                                    <h3>Working Hours</h3>
                                    <p>Monday - Saturday</p>
                                    <p>9:00 AM - 6:00 PM</p>
                                </div>
                            </div>

                            <div className="faq-section">
                                <h2>Frequently Asked Questions</h2>
                                <div className="faq-item">
                                    <h4>How can I track my bus in real-time?</h4>
                                    <p>Use our Dashboard to search for your bus number and view its live location on the map.</p>
                                </div>
                                <div className="faq-item">
                                    <h4>How do I report a bus delay or issue?</h4>
                                    <p>Use the Feedback form above and select "Complaint" or "Technical Issue" as the feedback type.</p>
                                </div>
                                <div className="faq-item">
                                    <h4>Can I suggest new routes or improvements?</h4>
                                    <p>Absolutely! Use the Feedback form and select "Suggestion" to share your ideas with us.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Contact;
