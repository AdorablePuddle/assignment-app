import Ionicons from "@expo/vector-icons/Ionicons";
import { getAuth } from '@react-native-firebase/auth';
import { Redirect, Tabs } from "expo-router";
import { Image, StyleSheet, useColorScheme, View } from "react-native";
import { DarkModePalette } from "../stylesheet/dark";
import { LightModePalette } from "../stylesheet/light";

export default function TabLayout() {
    const Palette = (useColorScheme() === "dark")? DarkModePalette : LightModePalette
    const user = getAuth().currentUser;
	const TopImage = require("../assets/images/top_light.png");

    if (!user) {
        return <Redirect href = "/(auth)/login" />
    }

    return (
        <View style = {[
            layoutStyleSheet.container,
            {
                backgroundColor : Palette.accent,
            }
        ]}>
            <Image 
                source = {TopImage}
                style = {layoutStyleSheet.top_logo}
            />
            <Tabs
                screenOptions = {{
                    sceneStyle : {
                        backgroundColor : Palette.accent,
                    },
                    tabBarActiveTintColor: Palette.color1,
                    tabBarInactiveTintColor: Palette.white,
                    headerStyle : {
                        backgroundColor: Palette.vignette,
                    },
                    headerShadowVisible : false,
                    headerTintColor : Palette.base,
                    tabBarStyle : {
                        backgroundColor: Palette.vignette,
                    },
                    animation : "shift"
                }}
            >
                <Tabs.Screen 
                    name = "index" 
                    options = {{ 
                        title: "Home",
                        headerShown : false,
                        tabBarIcon : ({ color, focused }) => (
                            <Ionicons name = {focused? "footsteps" : "footsteps-outline"} color = {color} size = {24} />
                        ),
                    }} 
                />
                <Tabs.Screen 
                    name = "heartrate" 
                    options = {{ 
                        title: "Heartrate",
                        headerShown : false,
                        tabBarIcon : ({ color, focused }) => (
                            <Ionicons name = {focused? "heart-sharp" : "heart-outline"} color = {color} size = {24} />
                        ),
                    }} 
                />
                <Tabs.Screen 
                    name = "preference" 
                    options = {{ 
                        title: "Setting",
                        headerShown : false,
                        tabBarIcon : ({ color, focused }) => (
                            <Ionicons name = {focused? "settings-sharp" : "settings-outline"} color = {color} size = {24} />
                        ),
                    }} 
                />
                <Tabs.Screen 
                    name = "tracking" 
                    options = {{ 
                        title: "Trackboard",
                        headerShown : false,
                        tabBarIcon : ({ color, focused }) => (
                            <Ionicons name = {focused? "analytics-sharp" : "analytics-outline"} color = {color} size = {24} />
                        ),
                    }} 
                />
            </Tabs>
        </View>
    );
}

const layoutStyleSheet = StyleSheet.create({
    container : {
        width : "100%",
        height : "100%"
    },
	top_logo : {
        alignSelf : "center",
		resizeMode : "stretch",
		width : "130%",
		height : "15%",
	},
})