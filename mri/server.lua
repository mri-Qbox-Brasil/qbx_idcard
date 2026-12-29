-- Card model and city logo, edited from the mri_Qadmin panel. Wraps cards.payload, so the original files stay as they are.
local config = require 'configs.server'
local cards = require 'server.modules.cards'
local models = require 'mri.models'

local ACE <const> = 'command.issueid'
local KVP <const> = 'mri:settings'
local DEFAULTS <const> = { model = 'original', logo = '', logoBackground = 'color', state = '', country = '' }
local LOGO_BACKGROUNDS <const> = { color = true, white = true, none = true }
local MAX_LOGO <const>, MAX_NAME <const> = 500, 28
local CARD_ORDER <const> = { 'id_card', 'driver_license', 'weaponlicense', 'lawyerpass' }

---@param value any
---@param max integer
---@return string?
local function text(value, max)
    if type(value) ~= 'string' then return end
    value = value:gsub('%c', ''):match('^%s*(.-)%s*$')
    local length = utf8.len(value)
    if length and length <= max then return value end
end

---@param input any
---@return table
local function sanitize(input)
    input = type(input) == 'table' and input or {}
    local logo = text(input.logo, MAX_LOGO)
    return {
        model = lib.table.contains(models.order, input.model) and input.model or DEFAULTS.model,
        logo = logo and (logo:find('^https?://') or logo:find('^nui://')) and logo or '',
        logoBackground = LOGO_BACKGROUNDS[input.logoBackground] and input.logoBackground or DEFAULTS.logoBackground,
        state = text(input.state, MAX_NAME) or '',
        country = text(input.country, MAX_NAME) or '',
    }
end

local saved = GetResourceKvpString(KVP)
local settings = sanitize(saved and json.decode(saved))

---@param name string
---@param card table payload of the original
---@param current table settings to apply
---@return table
local function dress(name, card, current)
    local model = models[current.model]
    if current.state ~= '' then
        if card.legal then card.legal = card.legal:gsub('San Andreas', (current.state:gsub('%%', '%%%%'))) end
        card.state = current.state
    end
    card.country = current.country ~= '' and current.country or model and model.country or card.country

    -- the panel wins; empty follows the city logo (setr mri:logo) and, without one, the card draws the state seal
    local logo = current.logo ~= '' and current.logo or GetConvar('mri:logo', '')
    card.emblem = logo ~= '' and logo or nil
    card.logoBackground = current.logoBackground

    if model then
        card.model = current.model
        for key, value in pairs(model.cards[name] or {}) do
            card[key] = key == 'legal' and value:format(card.state) or value
        end
    end
    return card
end

local payload = cards.payload
function cards.payload(name, metadata)
    return dress(name, payload(name, metadata), settings)
end

---@param src integer
---@return boolean
local function allowed(src)
    return IsPlayerAceAllowed(src, ACE)
end

-- every card in the given settings, for the preview
local function samples(src, current)
    local now = os.time()
    local list = {}
    local names, known = {}, {}
    for i = 1, #CARD_ORDER do
        if config.cards[CARD_ORDER[i]] then
            names[#names + 1] = CARD_ORDER[i]
            known[CARD_ORDER[i]] = true
        end
    end
    for name in pairs(config.cards) do
        if not known[name] then names[#names + 1] = name end
    end
    for i = 1, #names do
        local name = names[i]
        local card = config.cards[name]
        local metadata = cards.legacyMetadata(src, name)
        if metadata then
            metadata.cardId = ('%s1234567'):format(card.prefix)
            metadata.issued = os.date('%d/%m/%Y', now)
            metadata.expires = os.date('%d/%m/%Y', now + card.years * 365 * 86400)
            metadata.class = card.class
            metadata.dd = 'ABCD1234'
            list[#list + 1] = { name = name, label = card.label, card = dress(name, payload(name, metadata), current) }
        end
    end
    return list
end

local function answer(src, current)
    local thumbs = {}
    for i = 1, #models.order do
        local look = lib.table.clone(current)
        look.model = models.order[i]
        local first = samples(src, look)[1]
        thumbs[i] = { id = look.model, card = first and first.card }
    end
    return {
        ok = true,
        settings = current,
        cityLogo = GetConvar('mri:logo', ''),
        defaultState = config.issuer.state,
        defaultCountry = models[current.model] and models[current.model].country or config.issuer.country,
        thumbs = thumbs,
        cards = samples(src, current),
    }
end

lib.callback.register('mri_idcard:server:settings', function(src)
    if not allowed(src) then return { ok = false, error = 'no_permission' } end
    return answer(src, settings)
end)

lib.callback.register('mri_idcard:server:save', function(src, input)
    if not allowed(src) then return { ok = false, error = 'no_permission' } end
    if type(input) == 'table' and type(input.logo) == 'string' then
        local logo = text(input.logo, MAX_LOGO)
        if not logo or logo ~= '' and not logo:find('^https?://') and not logo:find('^nui://') then return { ok = false, error = 'bad_logo' } end
    end
    settings = sanitize(input)
    SetResourceKvp(KVP, json.encode(settings))
    return answer(src, settings)
end)

local function registerPlugin()
    if GetResourceState('mri_Qadmin') ~= 'started' then return end
    local texts = lib.loadJson(('mri.locales.%s'):format(GetConvar('ox:locale', 'pt-br'):lower() == 'pt-br' and 'pt-br' or 'en'))
    local ok, err = pcall(function()
        return exports.mri_Qadmin:RegisterPlugin({
            id = 'idcard',
            label = texts.plugin.label,
            icon = 'id-card',
            resource = cache.resource,
            htmlPath = 'mri/html/index.html',
            requiredPerms = { ACE },
            description = texts.plugin.description,
        })
    end)
    if not ok then lib.print.warn(('could not register the mri_Qadmin plugin: %s'):format(err)) end
end

-- pluginsReady covers a Qadmin restart; the start check covers this resource starting last
AddEventHandler('mri_Qadmin:server:pluginsReady', registerPlugin)
AddEventHandler('onResourceStart', function(name)
    if name == cache.resource or name == 'mri_Qadmin' then SetTimeout(500, registerPlugin) end
end)
