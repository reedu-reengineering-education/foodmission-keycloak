package eu.foodmission.keycloak.welcome;

import org.keycloak.Config;
import org.keycloak.events.EventListenerProvider;
import org.keycloak.events.EventListenerProviderFactory;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.KeycloakSessionFactory;

/**
 * Registers the "foodmission-welcome" event listener.
 *
 * <p>Enable it per realm under Realm settings → Events → Event listeners.
 *
 * <p>Optional config: {@code app-url}, the link of the "Get started" button in the welcome email.
 * Set it with the env var {@code KC_SPI_EVENTS_LISTENER__FOODMISSION_WELCOME__APP_URL}
 * or the CLI option {@code --spi-events-listener--foodmission-welcome--app-url}.
 * Without it, the email has no button.
 */
public class WelcomeEmailEventListenerProviderFactory implements EventListenerProviderFactory {

    public static final String ID = "foodmission-welcome";

    private String appUrl;

    @Override
    public EventListenerProvider create(KeycloakSession session) {
        return new WelcomeEmailEventListenerProvider(session, appUrl);
    }

    @Override
    public void init(Config.Scope config) {
        appUrl = config.get("app-url");
    }

    @Override
    public void postInit(KeycloakSessionFactory factory) {
    }

    @Override
    public void close() {
    }

    @Override
    public String getId() {
        return ID;
    }
}
