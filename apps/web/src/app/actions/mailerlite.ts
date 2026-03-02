'use server';

export async function registrarMailerLite(prevState: unknown, formData: FormData) {
    const email = formData.get('email') as string;
    const tipo = formData.get('tipo') as string;

    if (!email || !tipo) {
        return { error: 'Faltan campos requeridos.' };
    }

    const apiKey = process.env.MAILERLITE_API_KEY;
    if (!apiKey) {
        console.error('Falta MAILERLITE_API_KEY en las variables de entorno');
        return { error: 'Error de configuración del servidor. Intenta más tarde.' };
    }

    try {
        const response = await fetch('https://connect.mailerlite.com/api/subscribers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                email,
                fields: {
                    tipo_suscripcion: tipo,
                },
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('MailerLite Error:', errorData);
            return { error: 'Hubo un problema al registrar la suscripción. Inténtalo más tarde.' };
        }

        return { success: true, message: '¡Gracias por unirte!' };
    } catch (error) {
        console.error('Error enviando a MailerLite:', error);
        return { error: 'Error de conexión. Verifica tu internet e inténtalo nuevamente.' };
    }
}
