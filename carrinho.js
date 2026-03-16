// Configuração de inputs (certifique-se que esses IDs existem no seu HTML)
const getInputValue = (id) => document.getElementById(id)?.value || "";

async function processarCheckout() {
    const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    if (carrinho.length === 0) return alert("Carrinho vazio!");

    const total = carrinho.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const dadosVenda = {
        amount: total, // A API enviada já trata conversões se necessário
        customer: {
            name: getInputValue("nome"),
            email: getInputValue("email"),
            phone: getInputValue("telefone"),
            document: {
                number: getInputValue("cpf").replace(/\D/g, ""),
                type: "cpf"
            }
        },
        items: carrinho.map(item => ({
            title: item.name,
            unitPrice: item.price,
            quantity: item.quantity,
            tangible: false
        }))
    };

    try {
        const response = await fetch('/api/create-pix', {
            method: 'POST',
            body: JSON.stringify(dadosVenda)
        });

        const res = await response.json();

        if (res.data && res.data.qrCode) {
            abrirModalPix(res.data.qrCode, res.data.id);
            iniciarVerificacao(res.data.id);
        } else {
            alert("Erro: " + (res.error || "Falha na comunicação com BlackCatPay"));
        }
    } catch (err) {
        console.error("Erro no fetch:", err);
    }
}

function abrirModalPix(codigo, id) {
    document.getElementById("pix-modal").style.display = "flex";
    document.getElementById("pix-copia-e-cola").value = codigo;
    // Se a API retornar base64 para imagem, você pode injetar aqui:
    // document.getElementById("qrcode-container").innerHTML = `<img src="${res.data.pix.qrCodeBase64}" />`;
}

function copiarPix() {
    const text = document.getElementById("pix-copia-e-cola");
    text.select();
    document.execCommand("copy");
    alert("Código copiado!");
}

function iniciarVerificacao(transactionId) {
    const checkInterval = setInterval(async () => {
        try {
            const response = await fetch(`/api/check-status?id=${transactionId}`);
            const result = await response.json();

            // Status possíveis da BlackCatPay: PAID, CONFIRMED, etc.
            if (result.status === "PAID" || result.status === "CONFIRMED") {
                clearInterval(checkInterval);
                alert("Pagamento aprovado com sucesso!");
                localStorage.removeItem("carrinho");
                window.location.href = "sucesso.html"; 
            }
        } catch (e) {
            console.error("Erro na verificação", e);
        }
    }, 7000); // Verifica a cada 7 segundos para não sobrecarregar
}