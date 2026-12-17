package eu.foodmission.keycloak.welcome;

import java.util.HashMap;
import java.util.Map;

import org.jboss.logging.Logger;
import org.keycloak.email.EmailException;
import org.keycloak.email.EmailTemplateProvider;
import org.keycloak.events.Event;
import org.keycloak.events.EventListenerProvider;
import org.keycloak.events.EventType;
import org.keycloak.events.admin.AdminEvent;
import org.keycloak.events.admin.OperationType;
import org.keycloak.events.admin.ResourceType;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.RealmModel;
import org.keycloak.models.UserModel;

/**
 * Sends the themed {@code welcome.ftl} email when a user is created:
 * <ul>
 *   <li>{@code REGISTER} event: self-registration or first login through an identity provider</li>
 *   <li>admin {@code CREATE} event on a user: created through the Admin REST API
 *       (e.g. by a service account) or in the admin console</li>
 * </ul>
 */
public class WelcomeEmailEventListenerProvider implements EventListenerProvider {

    private static final Logger LOG = Logger.getLogger(WelcomeEmailEventListenerProvider.class);

    static final String SUBJECT_KEY = "welcomeSubject";
    static final String TEMPLATE = "welcome.ftl";

    private static final String USERS_PATH_PREFIX = "users/";

    private final KeycloakSession session;
    private final String appUrl;

    public WelcomeEmailEventListenerProvider(KeycloakSession session, String appUrl) {
        this.session = session;
        this.appUrl = appUrl;
    }

    @Override
    public void onEvent(Event event) {
        if (event.getType() != EventType.REGISTER) {
            return;
        }
        sendWelcomeEmail(event.getRealmId(), event.getUserId());
    }

    @Override
    public void onEvent(AdminEvent event, boolean includeRepresentation) {
        if (event.getOperationType() != OperationType.CREATE
                || event.getResourceType() != ResourceType.USER) {
            return;
        }
        sendWelcomeEmail(event.getRealmId(), userIdFromResourcePath(event.getResourcePath()));
    }

    /**
     * Returns the user ID of a {@code users/<id>} resource path, or null for any other path.
     * Sub-resources such as {@code users/<id>/federated-identity/<idp>} are also
     * {@code CREATE} events on {@code USER}, but they do not create a user.
     */
    static String userIdFromResourcePath(String resourcePath) {
        if (resourcePath == null || !resourcePath.startsWith(USERS_PATH_PREFIX)) {
            return null;
        }
        String userId = resourcePath.substring(USERS_PATH_PREFIX.length());
        if (userId.isEmpty() || userId.contains("/")) {
            return null;
        }
        return userId;
    }

    private void sendWelcomeEmail(String realmId, String userId) {
        if (realmId == null || userId == null) {
            return;
        }
        RealmModel realm = session.realms().getRealm(realmId);
        if (realm == null) {
            return;
        }
        UserModel user = session.users().getUserById(realm, userId);
        if (user == null || user.getEmail() == null || user.getEmail().isBlank()) {
            return;
        }

        Map<String, Object> attributes = new HashMap<>();
        if (appUrl != null && !appUrl.isBlank()) {
            attributes.put("appUrl", appUrl);
        }

        try {
            session.getProvider(EmailTemplateProvider.class)
                    .setRealm(realm)
                    .setUser(user)
                    .send(SUBJECT_KEY, TEMPLATE, attributes);
        } catch (EmailException e) {
            // Never fail the user creation because the welcome email could not be sent.
            LOG.warnf(e, "Failed to send welcome email to user %s in realm %s", user.getId(), realm.getName());
        }
    }

    @Override
    public void close() {
    }
}
