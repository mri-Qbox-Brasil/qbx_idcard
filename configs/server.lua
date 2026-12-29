return {
    photos = {
        provider = 'mysql',
        retakeOnIssue = false,
        cleanup = { intervalHours = 24, graceMinutes = 60 },
    },

    offerTime = 10000,

    tolerance = {
        view = 35.0,
        flash = 3.0,
        give = 2.5,
        handover = 3.0,
        keep = 10.0,
    },

    issuer = {
        state = 'San Andreas',
        country = 'USA',
        emblem = 'images/duck.png',
    },

    cards = {
        id_card = {
            label = 'Identidade',
            title = 'CARTEIRA DE IDENTIDADE',
            subtitle = 'REGISTRO GERAL',
            agency = 'Departamento de Trânsito',
            theme = 'id',
            numberLabel = 'ID',
            prefix = 'S',
            years = 8,
            legal = 'Este documento pertence ao Estado de San Andreas e deve ser apresentado quando solicitado. Alterar este documento é crime.',
        },
        driver_license = {
            label = 'Carteira de Motorista',
            title = 'CARTEIRA DE MOTORISTA',
            subtitle = 'HABILITAÇÃO PARA DIRIGIR',
            agency = 'Departamento de Trânsito',
            theme = 'driver',
            numberLabel = 'CNH',
            prefix = 'D',
            years = 5,
            class = 'AB',
            legal = 'Esta habilitação pertence ao Estado de San Andreas e deve ser apresentada a qualquer policial que a solicitar. Alterar este documento é crime.',
        },
        weaponlicense = {
            label = 'Porte de Armas',
            title = 'PORTE DE ARMAS',
            subtitle = 'PORTE VELADO',
            agency = 'Departamento de Justiça',
            theme = 'weapon',
            numberLabel = 'PORTE',
            prefix = 'W',
            years = 3,
            class = 'DEFESA',
            legal = 'Leve este porte sempre junto da arma registrada. Deve ser apresentado a qualquer policial que o solicitar.',
        },
        lawyerpass = {
            label = 'Carteira OAB',
            title = 'CARTEIRA OAB',
            subtitle = 'ADVOGADO(A)',
            agency = 'Ordem dos Advogados',
            theme = 'lawyer',
            numberLabel = 'OAB',
            prefix = 'L',
            years = 2,
            legal = 'Esta carteira identifica advogado(a) regular na Ordem dos Advogados de San Andreas. Não vale como documento de identidade.',
        },
    },
}
