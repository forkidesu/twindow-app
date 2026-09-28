import { useEffect, useState } from "react";
import { useUser } from "../context/FriendContext";
import { useAuth } from "../context/AuthContext";
import { format } from "date-fns";
import type { FriendRequest } from "../services/api";

const formatDateTime = (dateTime?: string) => {
  if (!dateTime) return "";

  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return dateTime;

  return format(date, "dd/MM/yyyy HH:mm");
};

const FriendsRequests = () => {
  const {
    friendRequests,
    getFriendRequests,
    acceptFriendRequest,
    rejectFriendRequest,
    cancelFriendRequest,
  } = useUser();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const pendingRequests = friendRequests.filter(
    (request) => request.status === "pending",
  );
  const receivedRequests = pendingRequests.filter(
    (request) => request.receiverUsername === user?.username,
  );
  const sentRequests = pendingRequests.filter(
    (request) => request.senderUsername === user?.username,
  );

  useEffect(() => {
    let isMounted = true;
    const loadRequests = async () => {
      try {
        setLoading(true);
        setErrorMessage("");
        await getFriendRequests();
      } catch {
        if (isMounted) setErrorMessage("Failed to load friend requests.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadRequests();

    return () => {
      isMounted = false;
    };
  }, [getFriendRequests]);

  const handleAccept = async (senderUsername: string) => {
    try {
      await acceptFriendRequest(senderUsername);
      setActionMessage(`Accepted ${senderUsername}`);
    } catch {
      setActionMessage(`Could not accept ${senderUsername}`);
    }
  };

  const handleReject = async (senderUsername: string) => {
    try {
      await rejectFriendRequest(senderUsername);
      setActionMessage(`Rejected ${senderUsername}`);
    } catch {
      setActionMessage(`Could not reject ${senderUsername}`);
    }
  };

  const handleCancel = async (receiverUsername: string) => {
    try {
      await cancelFriendRequest(receiverUsername);
      setActionMessage(`Cancelled request to ${receiverUsername}`);
    } catch {
      setActionMessage(`Could not cancel request to ${receiverUsername}`);
    }
  };

  return (
    <section className="friend-section">
      {loading && (
        <p className="friend-state-text">Loading friend requests...</p>
      )}
      {!loading && errorMessage && (
        <p className="friend-state-text error">
          Failed to load friend requests.
        </p>
      )}
      {!loading && !errorMessage && actionMessage && (
        <p className="friend-state-text">{actionMessage}</p>
      )}
      {!loading && !errorMessage && (
        <>
          <h3 className="friend-subheading">Received</h3>
          <ul className="friend-list">
            {receivedRequests.length > 0 ? (
              receivedRequests.map((request: FriendRequest) => (
                <li className="friend-list-item" key={request._id}>
                  <span className="friend-list-main">
                    <span>{request.senderUsername}</span>
                    <span className="friend-list-meta">
                      {formatDateTime(request.createdAt)}
                    </span>
                  </span>
                  <div className="friend-list-actions">
                    <button
                      className="friend-action-button-accept"
                      type="button"
                      onClick={() => handleAccept(request.senderUsername)}
                    >
                      accept
                    </button>
                    <button
                      className="friend-action-button-reject"
                      type="button"
                      onClick={() => handleReject(request.senderUsername)}
                    >
                      reject
                    </button>
                  </div>
                </li>
              ))
            ) : (
              <li className="friend-empty-state">No friend requests found</li>
            )}
          </ul>

          <h3 className="friend-subheading">Sent</h3>
          <ul className="friend-list">
            {sentRequests.length > 0 ? (
              sentRequests.map((request: FriendRequest) => (
                <li className="friend-list-item" key={request._id}>
                  <span className="friend-list-main">
                    <span>{request.receiverUsername}</span>
                    <span className="friend-list-meta">
                      {formatDateTime(request.createdAt)}
                    </span>
                  </span>
                  <div className="friend-list-actions">
                    <span className="friend-status-badge">pending</span>
                    <button
                      className="friend-action-button-reject"
                      type="button"
                      onClick={() => handleCancel(request.receiverUsername)}
                    >
                      cancel
                    </button>
                  </div>
                </li>
              ))
            ) : (
              <li className="friend-empty-state">No sent requests</li>
            )}
          </ul>
        </>
      )}
    </section>
  );
};
export default FriendsRequests;
