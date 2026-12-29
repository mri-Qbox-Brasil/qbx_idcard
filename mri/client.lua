-- Bridge between the panel (mri_Qadmin iframe) and the server.
local function texts()
    local locale = GetConvar('ox:locale', 'pt-br'):lower()
    return lib.loadJson(('mri.locales.%s'):format(locale == 'pt-br' and 'pt-br' or 'en')).ui
end

RegisterNUICallback('idcardSettings', function(_, cb)
    local result = lib.callback.await('mri_idcard:server:settings', false) or { ok = false, error = 'timeout' }
    result.texts = texts()
    cb(result)
end)

RegisterNUICallback('idcardSave', function(input, cb)
    cb(lib.callback.await('mri_idcard:server:save', false, input) or { ok = false, error = 'timeout' })
end)
