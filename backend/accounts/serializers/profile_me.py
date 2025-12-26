from rest_framework import serializers


class ProfileMeSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    profile_picture = serializers.SerializerMethodField()
    full_name = serializers.SerializerMethodField()
    sex = serializers.SerializerMethodField()
    sex_display = serializers.SerializerMethodField()
    date_of_birth = serializers.SerializerMethodField()
    short_bio = serializers.SerializerMethodField()
    country = serializers.SerializerMethodField()
    country_name = serializers.SerializerMethodField()
    city = serializers.SerializerMethodField()
    city_name = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()
    address_hint = serializers.SerializerMethodField()
    is_basic_complete = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(source='date_joined')
    updated_at = serializers.SerializerMethodField()

    def get_profile_picture(self, user):
        img = getattr(user, 'profile_image', None)
        if img and img.image:
            request = self.context.get('request')
            try:
                url = img.image.url
            except Exception:
                return None
            if request:
                return request.build_absolute_uri(url)
            return url
        return None

    def get_full_name(self, user):
        bp = getattr(user, 'basic_profile', None)
        if bp:
            parts = [bp.first_name or '', bp.last_name or '']
            return ' '.join([p for p in parts if p]).strip()
        # fallback to username
        return getattr(user, 'username', '')

    def get_sex(self, user):
        bp = getattr(user, 'basic_profile', None)
        return bp.sex if bp else None

    def get_sex_display(self, user):
        bp = getattr(user, 'basic_profile', None)
        if bp:
            return bp.get_sex_display()
        return None

    def get_date_of_birth(self, user):
        bp = getattr(user, 'basic_profile', None)
        return bp.dob.isoformat() if bp and bp.dob else None

    def get_short_bio(self, user):
        bp = getattr(user, 'basic_profile', None)
        return bp.bio if bp else None

    def get_country(self, user):
        bp = getattr(user, 'basic_profile', None)
        return bp.country.id if bp and bp.country else None

    def get_country_name(self, user):
        bp = getattr(user, 'basic_profile', None)
        return bp.country.name if bp and bp.country else None

    def get_city(self, user):
        bp = getattr(user, 'basic_profile', None)
        return bp.city.id if bp and bp.city else None

    def get_city_name(self, user):
        bp = getattr(user, 'basic_profile', None)
        return bp.city.name if bp and bp.city else None

    def get_location(self, user):
        bp = getattr(user, 'basic_profile', None)
        return bp.location if bp else None

    def get_address_hint(self, user):
        # no explicit address_hint field; reuse location or empty
        bp = getattr(user, 'basic_profile', None)
        return bp.location if bp else None

    def get_is_basic_complete(self, user):
        bp = getattr(user, 'basic_profile', None)
        if not bp:
            return False
        required = [bp.first_name, bp.sex, bp.dob]
        return all(bool(x) for x in required)

    def get_updated_at(self, user):
        # no updated_at on basic profile; use last_login as an approximation
        val = getattr(user, 'last_login', None)
        return val
