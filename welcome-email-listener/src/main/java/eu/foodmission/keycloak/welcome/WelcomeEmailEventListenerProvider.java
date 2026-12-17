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
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.RealmModel;
import org.keycloak.models.UserModel;

/**
 * Sends the themed {@code welcome.ftl} email when a user registers
 * (self-registration or first login through an identity provider).
 */
public class WelcomeEmailEventListenerProvider implements EventListenerProvider {

    private static final Logger LOG = Logger.getLogger(WelcomeEmailEventListenerProvider.class);

    static final String SUBJECT_KEY = "welcomeSubject";
    static final String TEMPLATE = "welcome.ftl";

    private final KeycloakSession session;
    private final String appUrl;

    public WelcomeEmailEventListenerProvider(KeycloakSession session, String appUrl) {
        this.session = session;
        this.appUrl = appUrl;
    }

    @Override
    public void onEvent(Event event) {
        if (event.getType() != EventType.REGISTER || event.getUserId() == null) {
            return;
        }

        RealmModel realm = session.realms().getRealm(event.getRealmId());
        if (realm == null) {
            return;
        }
        UserModel user = session.users().getUserById(realm, event.getUserId());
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
            // Never fail the registration because the welcome email could not be sent.
            LOG.warnf(e, "Failed to send welcome email to user %s in realm %s", user.getId(), realm.getName());
        }
    }

    @Override
    public void onEvent(AdminEvent event, boolean includeRepresentation) {
    }

    @Override
    public void close() {
    }
}
