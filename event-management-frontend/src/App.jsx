import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:8082/api";

const imageLibrary = {
  concert:
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
  conference:
    "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
  food:
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80",
  workshop:
    "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
  celebration:
    "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80",
  management:
    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
  nightlife:
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
  sports:
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80",
  wedding:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
  art:
    "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80",
  college:
    "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80",
};

const homeEvents = [
  {
    title: "Music Concert",
    text: "Book energetic live shows and track your reservations easily.",
    image: imageLibrary.concert,
  },
  {
    title: "Tech Conference",
    text: "Explore professional events, talks, workshops, and summits.",
    image: imageLibrary.conference,
  },
  {
    title: "Food Festival",
    text: "Discover festivals, city events, and celebration experiences.",
    image: imageLibrary.food,
  },
  {
    title: "Wedding Events",
    text: "Organize receptions, celebrations, and guest experiences beautifully.",
    image: imageLibrary.wedding,
  },
  {
    title: "College Fest",
    text: "Promote campus shows, cultural nights, and student programs.",
    image: imageLibrary.college,
  },
  {
    title: "Sports Meet",
    text: "List tournaments, matches, and active community events.",
    image: imageLibrary.sports,
  },
];

const managementHighlights = [
  {
    title: "Admin",
    text: "Approve events and manage users and managers.",
    image: imageLibrary.management,
  },
  {
    title: "Manager",
    text: "Create events and maintain event details.",
    image: imageLibrary.workshop,
  },
  {
    title: "User",
    text: "Sign up, book approved events, and view bookings.",
    image: imageLibrary.celebration,
  },
];

async function readResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error("Request failed");
  }

  return readResponse(response);
}

function getEventImage(eventName = "") {
  const name = eventName.toLowerCase();

  if (name.includes("music") || name.includes("concert")) {
    return imageLibrary.concert;
  }

  if (
    name.includes("pub") ||
    name.includes("club") ||
    name.includes("dj") ||
    name.includes("night") ||
    name.includes("dance")
  ) {
    return imageLibrary.nightlife;
  }

  if (name.includes("tech") || name.includes("conference") || name.includes("summit")) {
    return imageLibrary.conference;
  }

  if (name.includes("food") || name.includes("festival")) {
    return imageLibrary.food;
  }

  if (
    name.includes("wedding") ||
    name.includes("marriage") ||
    name.includes("reception")
  ) {
    return imageLibrary.wedding;
  }

  if (
    name.includes("sport") ||
    name.includes("cricket") ||
    name.includes("football") ||
    name.includes("match") ||
    name.includes("tournament")
  ) {
    return imageLibrary.sports;
  }

  if (
    name.includes("art") ||
    name.includes("exhibition") ||
    name.includes("expo") ||
    name.includes("gallery")
  ) {
    return imageLibrary.art;
  }

  if (
    name.includes("college") ||
    name.includes("campus") ||
    name.includes("cultural") ||
    name.includes("fest")
  ) {
    return imageLibrary.college;
  }

  if (
    name.includes("party") ||
    name.includes("birthday") ||
    name.includes("celebration") ||
    name.includes("show")
  ) {
    return imageLibrary.celebration;
  }

  if (
    name.includes("business") ||
    name.includes("startup") ||
    name.includes("meeting") ||
    name.includes("workshop")
  ) {
    return imageLibrary.management;
  }

  return imageLibrary.workshop;
}

function App() {
  const [page, setPage] = useState("signup");
  const [message, setMessage] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [managerMessage, setManagerMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [myBookings, setMyBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);
  const [events, setEvents] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [editEvent, setEditEvent] = useState({
    name: "",
    date: "",
    location: "",
    price: "",
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    try {
      const data = await apiRequest("/events");
      setEvents(data);
    } catch (error) {
      setMessage("Could not load events. Check if backend is running.");
    }
  }

  async function fetchUsers() {
    const data = await apiRequest("/admin/users");
    setUsers(data.filter((user) => user.role === "USER"));
  }

  async function fetchManagers() {
    const data = await apiRequest("/admin/managers");
    setManagers(data);
  }

  async function fetchBookings(userEmail) {
    if (!userEmail) {
      return;
    }

    const data = await apiRequest(`/bookings/${userEmail}`);
    setMyBookings(data);
  }

  async function handleSignup(e) {
    e.preventDefault();

    const newUser = {
      name: e.target.name.value,
      email: e.target.email.value,
      password: e.target.password.value,
      role: "USER",
    };

    try {
      const result = await apiRequest("/auth/signup", {
        method: "POST",
        body: JSON.stringify(newUser),
      });

      setMessage(result);
      setPage("login");
      e.target.reset();
    } catch (error) {
      setMessage("Signup failed. Check backend connection.");
    }
  }

  async function handleLogin(e) {
    e.preventDefault();

    const loginData = {
      email: e.target.email.value,
      password: e.target.password.value,
    };

    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(loginData),
      });

      if (typeof result === "string") {
        setMessage(result);
        return;
      }

      setMessage("");
      setCurrentUser(result);
      await fetchEvents();

      if (result.role === "ADMIN") {
        await fetchUsers();
        await fetchManagers();
        setPage("admin");
      } else if (result.role === "MANAGER") {
        setPage("manager");
      } else {
        await fetchBookings(result.email);
        setPage("user");
      }
    } catch (error) {
      setMessage("Invalid email or password.");
    }
  }

  async function bookEvent(eventName) {
    if (!currentUser) {
      setBookingMessage("Please login again before booking.");
      return;
    }

    const alreadyBooked = myBookings.some((booking) => booking.eventName === eventName);

    if (alreadyBooked) {
      setBookingMessage("You already booked " + eventName + ".");
      return;
    }

    try {
      await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({
          userEmail: currentUser.email,
          eventName: eventName,
        }),
      });

      setBookingMessage(eventName + " booked successfully!");
      await fetchBookings(currentUser.email);
    } catch (error) {
      setBookingMessage("Booking failed. Try again.");
    }
  }

  async function createEvent(e) {
    e.preventDefault();

    const newEvent = {
      name: e.target.name.value,
      date: e.target.date.value,
      location: e.target.location.value,
      price: e.target.price.value,
    };

    try {
      await apiRequest("/events", {
        method: "POST",
        body: JSON.stringify(newEvent),
      });

      setManagerMessage("Event created successfully. Waiting for admin approval.");
      setTimeout(() => setManagerMessage(""), 3000);
      e.target.reset();
      await fetchEvents();
    } catch (error) {
      setManagerMessage("Event creation failed. Try again.");
      setTimeout(() => setManagerMessage(""), 3000);
    }
  }

  async function deleteEvent(index) {
    const event = events[index];

    try {
      await apiRequest(`/events/${event.id}`, {
        method: "DELETE",
      });

      await fetchEvents();
    } catch (error) {
      setManagerMessage("Event delete failed.");
      setTimeout(() => setManagerMessage(""), 3000);
    }
  }

  function startEdit(index) {
    const event = events[index];

    setEditIndex(index);
    setEditEvent({
      name: event.name,
      date: event.date,
      location: event.location,
      price: event.price,
    });
    setPage("managerEditEvent");
  }

  function handleEditChange(e) {
    setEditEvent({
      ...editEvent,
      [e.target.name]: e.target.value,
    });
  }

  async function updateEvent(e) {
    e.preventDefault();

    const event = events[editIndex];

    try {
      await apiRequest(`/events/${event.id}`, {
        method: "PUT",
        body: JSON.stringify(editEvent),
      });

      setEditIndex(null);
      setEditEvent({
        name: "",
        date: "",
        location: "",
        price: "",
      });
      await fetchEvents();
      setPage("managerAllEvents");
    } catch (error) {
      setManagerMessage("Event update failed.");
      setTimeout(() => setManagerMessage(""), 3000);
    }
  }

  async function approveEvent(index) {
    const event = events[index];

    try {
      await apiRequest(`/events/${event.id}/approve`, {
        method: "PUT",
      });

      await fetchEvents();
    } catch (error) {
      setAdminMessage("Event approval failed.");
    }
  }

  async function rejectEvent(index) {
    const event = events[index];

    try {
      await apiRequest(`/events/${event.id}/reject`, {
        method: "DELETE",
      });

      await fetchEvents();
    } catch (error) {
      setAdminMessage("Event rejection failed.");
    }
  }

  async function createManager(e) {
    e.preventDefault();

    const newManager = {
      name: e.target.name.value,
      email: e.target.email.value,
      password: e.target.password.value,
      role: "MANAGER",
    };

    try {
      const result = await apiRequest("/admin/managers", {
        method: "POST",
        body: JSON.stringify(newManager),
      });

      setAdminMessage(result);
      setTimeout(() => setAdminMessage(""), 3000);
      e.target.reset();
      await fetchManagers();
    } catch (error) {
      setAdminMessage("Manager creation failed.");
      setTimeout(() => setAdminMessage(""), 3000);
    }
  }

  async function deleteManager(id) {
    try {
      const result = await apiRequest(`/admin/managers/${id}`, {
        method: "DELETE",
      });

      setAdminMessage(result);
      setTimeout(() => setAdminMessage(""), 3000);
      await fetchManagers();
    } catch (error) {
      setAdminMessage("Manager delete failed.");
      setTimeout(() => setAdminMessage(""), 3000);
    }
  }

  function logout() {
    setMessage("");
    setBookingMessage("");
    setAdminMessage("");
    setManagerMessage("");
    setCurrentUser(null);
    setMyBookings([]);
    setEditIndex(null);
    setPage("signup");
  }

  return (
    <div className="app">
      {(page === "signup" || page === "login") && (
        <div className="auth-page">
          <div className="auth-hero">
            <div className="brand-panel">
              <p className="eyebrow">Event Booking Platform</p>
              <h1>EventSphere Hub</h1>
              <p>
                Book events, manage listings, approve requests, and keep every
                reservation organized in one simple platform.
              </p>

              <div className="hero-highlights">
                <div className="highlight-card">
                  <img src={imageLibrary.concert} alt="Concert event" />
                  <span>Live Concerts</span>
                </div>
                <div className="highlight-card">
                  <img src={imageLibrary.conference} alt="Conference event" />
                  <span>Conferences</span>
                </div>
                <div className="highlight-card">
                  <img src={imageLibrary.food} alt="Festival event" />
                  <span>Festivals</span>
                </div>
              </div>
            </div>

            {page === "signup" && (
              <div className="auth-card">
                <h2>User Sign Up</h2>

                <form onSubmit={handleSignup}>
                  <input name="name" type="text" placeholder="Enter Name" autoComplete="off" required />
                  <input name="email" type="email" placeholder="Enter Email" autoComplete="off" required />
                  <input name="password" type="password" placeholder="Enter Password" autoComplete="new-password" required />
                  <button type="submit">Create Account</button>
                </form>

                <p>
                  Already have an account?{" "}
                  <button
                    className="link-button"
                    onClick={() => {
                      setMessage("");
                      setPage("login");
                    }}
                  >
                    Login
                  </button>
                </p>
              </div>
            )}

            {page === "login" && (
              <div className="auth-card">
                <h2>Login</h2>

                {message && (
                  <p className={message.includes("Invalid") || message.includes("failed") ? "error" : "success"}>
                    {message}
                  </p>
                )}

                <form onSubmit={handleLogin}>
                  <input name="email" type="email" placeholder="Enter Email" autoComplete="off" required />
                  <input name="password" type="password" placeholder="Enter Password" autoComplete="new-password" required />
                  <button type="submit">Login</button>
                </form>

                <p>
                  New user?{" "}
                  <button
                    className="link-button"
                    onClick={() => {
                      setMessage("");
                      setPage("signup");
                    }}
                  >
                    Sign Up
                  </button>
                </p>
              </div>
            )}
          </div>

          <HomeShowcase />
        </div>
      )}

      {page !== "signup" && page !== "login" && (
        <div className="portal-page">
          <div className="topbar">
            <div>
              <h1>EventSphere Hub</h1>
              <p>Plan, approve, and book events with clarity.</p>
            </div>
            <button onClick={logout}>Logout</button>
          </div>

          {page === "user" && (
            <UserDashboard
              currentUser={currentUser}
              events={events}
              myBookings={myBookings}
              setPage={setPage}
            />
          )}

          {page === "userEvents" && (
            <Section
              title="Available Events"
              subtitle="Only admin-approved events are shown here."
              back={() => setPage("user")}
            >
              {bookingMessage && (
                <p className={bookingMessage.includes("already") || bookingMessage.includes("failed") ? "error" : "success"}>
                  {bookingMessage}
                </p>
              )}

              <div className="card-grid">
                {events
                  .filter((event) => event.status === "Approved")
                  .map((event, index) => (
                    <EventCard key={event.id || index} event={event}>
                      <button onClick={() => bookEvent(event.name)}>Book Event</button>
                    </EventCard>
                  ))}
              </div>
            </Section>
          )}

          {page === "userBookings" && (
            <Section
              title="My Bookings"
              subtitle="Your confirmed event reservations appear here."
              back={() => setPage("user")}
            >
              {myBookings.length === 0 ? (
                <EmptyState title="No bookings yet" text="Book an event to see it here." />
              ) : (
                <div className="card-grid">
                  {myBookings.map((booking, index) => (
                    <div className="small-card booking-card" key={booking.id || index}>
                      <img src={getEventImage(booking.eventName)} alt={booking.eventName} />
                      <div>
                        <h3>{booking.eventName}</h3>
                        <p>Status: {booking.status}</p>
                        <p>Date: {booking.bookingDate}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          )}

          {page === "userProfile" && (
            <Section
              title="My Profile"
              subtitle="Your account details for this event portal."
              back={() => setPage("user")}
            >
              <div className="profile-detail-card">
                <div className="avatar big-avatar">
                  {currentUser?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <h3>{currentUser?.name}</h3>
                  <p>Email: {currentUser?.email}</p>
                  <p>Role: {currentUser?.role}</p>
                </div>
              </div>
            </Section>
          )}

          {page === "manager" && (
            <ManagerDashboard
              currentUser={currentUser}
              events={events}
              setPage={setPage}
            />
          )}

          {page === "managerAddEvent" && (
            <Section
              title="Add Event"
              subtitle="Create an event request. Admin approval is required before users can book it."
              back={() => setPage("manager")}
            >
              {managerMessage && (
                <div className={managerMessage.includes("failed") ? "toast error-toast" : "toast success-toast"}>
                  {managerMessage}
                </div>
              )}

              <div className="form-layout">
                <div className="form-visual add-event-visual">
                  <h3>New Event</h3>
                  <p>Add useful details so users can understand the event quickly.</p>
                </div>
                <form className="form-card" onSubmit={createEvent}>
                  <input name="name" type="text" placeholder="Event Name" required />
                  <input name="date" type="text" placeholder="Event Date" required />
                  <input name="location" type="text" placeholder="Location" required />
                  <input name="price" type="text" placeholder="Price" required />
                  <button type="submit">Create Event</button>
                </form>
              </div>
            </Section>
          )}

          {page === "managerAllEvents" && (
            <Section
              title="All Events"
              subtitle="Edit event details or remove events that should not appear anymore."
              back={() => setPage("manager")}
            >
              <div className="card-grid">
                {events.map((event, index) => (
                  <EventCard key={event.id || index} event={event}>
                    <button onClick={() => startEdit(index)}>Edit</button>
                    <button className="danger" onClick={() => deleteEvent(index)}>
                      Delete
                    </button>
                  </EventCard>
                ))}
              </div>
            </Section>
          )}

          {page === "managerEditEvent" && (
            <Section
              title="Update Event"
              subtitle="Changes are reflected immediately in the manager and user views."
              back={() => setPage("managerAllEvents")}
            >
              <div className="form-layout">
                <div className="form-visual edit-event-visual">
                  <h3>Event Update</h3>
                  <p>Keep event information accurate and easy to scan.</p>
                </div>
                <form className="form-card" onSubmit={updateEvent}>
                  <input name="name" type="text" value={editEvent.name} onChange={handleEditChange} required />
                  <input name="date" type="text" value={editEvent.date} onChange={handleEditChange} required />
                  <input name="location" type="text" value={editEvent.location} onChange={handleEditChange} required />
                  <input name="price" type="text" value={editEvent.price} onChange={handleEditChange} required />
                  <button type="submit">Update Event</button>
                </form>
              </div>
            </Section>
          )}

          {page === "admin" && (
            <Dashboard
              title="Admin Portal"
              subtitle="Manage users, managers, and event approvals."
              cards={[
                {
                  title: "Add Manager",
                  text: "Create manager login accounts.",
                  page: "adminAddManager",
                  image: imageLibrary.management,
                },
                {
                  title: "View Managers",
                  text: "Review manager account details.",
                  page: "adminManagers",
                  image: imageLibrary.conference,
                },
                {
                  title: "View Users",
                  text: "See registered user accounts.",
                  page: "adminUsers",
                  image: imageLibrary.celebration,
                },
                {
                  title: "Approve Events",
                  text: "Approve or reject event requests.",
                  page: "adminEvents",
                  image: imageLibrary.workshop,
                },
              ]}
              setPage={async (nextPage) => {
                if (nextPage === "adminManagers") {
                  await fetchManagers();
                }
                if (nextPage === "adminUsers") {
                  await fetchUsers();
                }
                if (nextPage === "adminEvents") {
                  await fetchEvents();
                }
                setPage(nextPage);
              }}
            />
          )}

          {page === "adminAddManager" && (
            <Section
              title="Add Manager"
              subtitle="Create a manager account that can log in and submit events."
              back={() => setPage("admin")}
            >
              {adminMessage && (
                <div className={adminMessage.includes("already") || adminMessage.includes("failed") ? "toast error-toast" : "toast success-toast"}>
                  {adminMessage}
                </div>
              )}

              <div className="form-layout">
                <div className="form-visual manager-visual">
                  <h3>Manager Access</h3>
                  <p>Managers can create and maintain event listings.</p>
                </div>
                <form className="form-card" onSubmit={createManager} autoComplete="off">
                  <input name="name" type="text" placeholder="Manager Name" autoComplete="off" required />
                  <input name="email" type="email" placeholder="Manager Email" autoComplete="off" required />
                  <input name="password" type="password" placeholder="Manager Password" autoComplete="new-password" required />
                  <button type="submit">Create Manager</button>
                </form>
              </div>
            </Section>
          )}

          {page === "adminManagers" && (
            <Section
              title="Managers"
              subtitle="All manager login accounts created by the admin."
              back={() => setPage("admin")}
            >
              {adminMessage && (
                <div className={adminMessage.includes("failed") ? "toast error-toast" : "toast success-toast"}>
                  {adminMessage}
                </div>
              )}

              <div className="card-grid">
                {managers.map((manager, index) => (
                  <ProfileCard key={manager.id || index} title={manager.name} email={manager.email} role={manager.role}>
                    <button className="danger" onClick={() => deleteManager(manager.id)}>
                      Delete Manager
                    </button>
                  </ProfileCard>
                ))}
              </div>
            </Section>
          )}

          {page === "adminUsers" && (
            <Section
              title="Registered Users"
              subtitle="Users who signed up through the portal."
              back={() => setPage("admin")}
            >
              {users.length === 0 ? (
                <EmptyState title="No users registered yet" text="New signups will appear here." />
              ) : (
                <div className="card-grid">
                  {users.map((user, index) => (
                    <ProfileCard key={user.id || index} title={user.name} email={user.email} role={user.role} />
                  ))}
                </div>
              )}
            </Section>
          )}

          {page === "adminEvents" && (
            <Section
              title="Approve or Reject Events"
              subtitle="Pending manager events become visible to users only after approval."
              back={() => setPage("admin")}
            >
              {adminMessage && <p className={adminMessage.includes("failed") ? "error" : "success"}>{adminMessage}</p>}
              <div className="card-grid">
                {events.map((event, index) => (
                  <EventCard key={event.id || index} event={event}>
                    {event.status === "Pending" ? (
                      <>
                        <button onClick={() => approveEvent(index)}>Approve</button>
                        <button className="danger" onClick={() => rejectEvent(index)}>
                          Reject
                        </button>
                      </>
                    ) : (
                      <p className="success">Approved event</p>
                    )}
                  </EventCard>
                ))}
              </div>
            </Section>
          )}
        </div>
      )}
    </div>
  );
}

function HomeShowcase() {
  return (
    <div className="home-showcase">
      <section className="home-section explore-section">
        <div className="home-section-title">
          <p className="eyebrow">Explore Events</p>
          <h2>Popular events for every audience</h2>
          <p>
            Browse beautiful event experiences across concerts, conferences,
            festivals, weddings, campus programs, and sports.
          </p>
        </div>

        <div className="home-event-grid">
          {homeEvents.map((event) => (
            <article className="home-event-card" key={event.title}>
              <img src={event.image} alt={event.title} />
              <div>
                <h3>{event.title}</h3>
                <p>{event.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-feature-band">
        <div>
          <p className="eyebrow">Modern Event Portal</p>
          <h2>Create a smooth booking experience</h2>
          <p>
            Users can discover events, managers can prepare listings, and admins can
            keep every event approved before it appears online.
          </p>
        </div>
        <div className="feature-image-stack">
          <img src={imageLibrary.conference} alt="Conference stage" />
          <img src={imageLibrary.celebration} alt="Event celebration" />
        </div>
      </section>

      <section className="category-strip">
        <span>Concerts</span>
        <span>Conferences</span>
        <span>Festivals</span>
        <span>Weddings</span>
        <span>Campus Events</span>
        <span>Sports</span>
      </section>
    </div>
  );
}

function UserDashboard({ currentUser, events, myBookings, setPage }) {
  const approvedEvents = events.filter((event) => event.status === "Approved");
  const nextEvent = approvedEvents[0];

  return (
    <div className="dashboard user-dashboard">
      <div className="user-welcome">
        <div>
          <p className="eyebrow">Welcome Back</p>
          <h2>{currentUser?.name || "User"}</h2>
          <p>Browse approved events, book your seat, and track your reservations.</p>
        </div>

        <div className="welcome-card">
          <span>{approvedEvents.length}</span>
          <p>Available Events</p>
        </div>

        <div className="welcome-card">
          <span>{myBookings.length}</span>
          <p>Your Bookings</p>
        </div>
      </div>

      <div className="user-dashboard-grid">
        <button
          className="action-card featured-action"
          onClick={() => setPage("userEvents")}
          style={{ backgroundImage: `url(${imageLibrary.concert})` }}
        >
          <span className="card-glow"></span>
          <h3>Explore Events</h3>
          <p>View approved concerts, conferences, festivals, and celebrations.</p>
        </button>

        <button
          className="action-card"
          onClick={() => setPage("userBookings")}
          style={{ backgroundImage: `url(${imageLibrary.celebration})` }}
        >
          <span className="card-glow"></span>
          <h3>My Bookings</h3>
          <p>See every event you have reserved.</p>
        </button>

        <button
          className="action-card"
          onClick={() => setPage("userProfile")}
          style={{ backgroundImage: `url(${imageLibrary.management})` }}
        >
          <span className="card-glow"></span>
          <h3>My Profile</h3>
          <p>Check your user account details.</p>
        </button>
      </div>

      {nextEvent && (
        <div className="next-event-strip">
          <img src={getEventImage(nextEvent.name)} alt={nextEvent.name} />
          <div>
            <p className="eyebrow">Featured Event</p>
            <h3>{nextEvent.name}</h3>
            <p>
              {nextEvent.date} | {nextEvent.location} | {nextEvent.price}
            </p>
          </div>
          <button onClick={() => setPage("userEvents")}>Book Now</button>
        </div>
      )}
    </div>
  );
}

function ManagerDashboard({ events, setPage }) {
  const pendingEvents = events.filter((event) => event.status === "Pending");
  const approvedEvents = events.filter((event) => event.status === "Approved");
  const latestEvent = events[0];

  return (
    <div className="dashboard user-dashboard manager-dashboard">
      <div className="user-welcome manager-welcome">
        <div className="welcome-card">
          <span>{events.length}</span>
          <p>Total Events</p>
        </div>

        <div className="welcome-card">
          <span>{pendingEvents.length}</span>
          <p>Pending Approval</p>
        </div>

        <div className="welcome-card">
          <span>{approvedEvents.length}</span>
          <p>Approved</p>
        </div>
      </div>

      <div className="manager-dashboard-grid">
        <button
          className="action-card featured-action"
          onClick={() => setPage("managerAddEvent")}
          style={{ backgroundImage: `url(${imageLibrary.management})` }}
        >
          <span className="card-glow"></span>
          <h3>Add Event</h3>
          <p>Create a new event request for admin approval.</p>
        </button>

        <button
          className="action-card featured-action"
          onClick={() => setPage("managerAllEvents")}
          style={{ backgroundImage: `url(${imageLibrary.conference})` }}
        >
          <span className="card-glow"></span>
          <h3>Manage Events</h3>
          <p>View, edit, and delete event listings.</p>
        </button>
      </div>

      {latestEvent && (
        <div className="next-event-strip manager-strip">
          <img src={getEventImage(latestEvent.name)} alt={latestEvent.name} />
          <div>
            <p className="eyebrow">Latest Event</p>
            <h3>{latestEvent.name}</h3>
            <p>
              {latestEvent.date} | {latestEvent.location} | {latestEvent.status}
            </p>
          </div>
          <button onClick={() => setPage("managerAllEvents")}>View Events</button>
        </div>
      )}
    </div>
  );
}

function Dashboard({ cards, setPage }) {
  return (
    <div className="dashboard">
      <div className="dashboard-grid">
        {cards.map((card) => (
          <button
            className="action-card"
            key={card.page}
            onClick={() => setPage(card.page)}
            style={{ backgroundImage: `url(${card.image})` }}
          >
            <span className="card-glow"></span>
            <h3>{card.title}</h3>
            <p>{card.text}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function Section({ title, subtitle, back, children }) {
  return (
    <div className="section">
      <div className="section-header">
        <button className="secondary" onClick={back}>Back</button>
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function EventCard({ event, children }) {
  return (
    <div className="event-card">
      <img src={getEventImage(event.name)} alt={event.name} />
      <div className="event-content">
        <span className={event.status === "Approved" ? "badge approved" : "badge pending"}>
          {event.status}
        </span>
        <h3>{event.name}</h3>
        <p>Date: {event.date}</p>
        <p>Location: {event.location}</p>
        <p>Price: {event.price}</p>
        <div className="button-row">{children}</div>
      </div>
    </div>
  );
}

function ProfileCard({ title, email, role, children }) {
  return (
    <div className="profile-card">
      <div className="avatar">{title.charAt(0).toUpperCase()}</div>
      <div>
        <h3>{title}</h3>
        <p>Email: {email}</p>
        <span>{role}</span>
        {children && <div className="button-row">{children}</div>}
      </div>
    </div>
  );
}

function EmptyState({ title, text }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export default App;
